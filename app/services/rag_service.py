import shutil
import sys
import uuid
import os
import json

from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Optional, AsyncGenerator, Iterator

from fastapi import UploadFile
from sqlalchemy.orm import Session

from langchain_core.messages import HumanMessage
# from langchain_ollama import ChatOllama
from langchain_groq import ChatGroq
from langchain_core.documents import Document
from sentence_transformers import CrossEncoder
from rank_bm25 import BM25Okapi

from app.src.RAG_Pipeline.exception import CustomException
from app.src.RAG_Pipeline.logger import logging
from app.src.RAG_Pipeline.components.data_ingestion import DataIngestion
from app.src.RAG_Pipeline.components.data_transformation import DataTransformation
from app.src.RAG_Pipeline.utils import export_token_count_message_to_json
from app.services.agent_service import AgentService
from dotenv import load_dotenv

load_dotenv()

def _truthy(value: str) -> bool:
    return str(value).strip().lower() in {"1", "true", "yes", "y", "on"}

TEMP_UPLOAD_DIR = Path("./temp_uploads")
TEMP_UPLOAD_DIR.mkdir(exist_ok=True)

VECTOR_STORE_ROOT = Path(os.getenv("VECTOR_STORE_ROOT", "./vector_stores"))
VECTOR_STORE_ROOT.mkdir(exist_ok=True)
_SUPPORTS_VISION_ENV = _truthy(os.getenv("LLM_SUPPORTS_VISION", "false"))


os.environ['GROQ_API_KEY'] = os.getenv('GROQ_API_KEY')

RRF_K = os.getenv("RRF_K")


# Initialize the model at the class __init__ or module level (global loading only once)
# Recommended lightweight model: cross-encoder/ms-marco-MiniLM-L-6-v2 (fast, English)
# For higher accuracy or multilingual needs, you can switch to BAAI/bge-reranker-v2-m3
_RERANKER_MODEL = None






class RAGService:
    """Orchestrates the RAG ingestion + transformation pipeline."""

    supports_vision: bool = _SUPPORTS_VISION_ENV

    def __init__(self) -> None:
        self.data_ingestion = DataIngestion()
        self.data_transformer = DataTransformation()
        self.llm_model = ChatGroq(
            model=os.getenv("LLM_MODEL_NAME") or "meta-llama/llama-prompt-guard-2-86m",
            temperature=os.getenv("TEMPERATURE"),
            max_retries=os.getenv("MAX_RETRIES")
        )


    def _get_llm_model(self):
        return self.llm_model


    def _get_reranker(self):
        global _RERANKER_MODEL
        if _RERANKER_MODEL is None:
            # Note: Using a lightweight model here to balance speed and performance
            _RERANKER_MODEL = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
        return _RERANKER_MODEL









    # ------------------------------------------------------------------ #
    # Public API
    # ------------------------------------------------------------------ #
    async def ingest(
        self,
        db: Session,
        agent_id: int,
        file: UploadFile,
        project_name: str = "RAG_Pipeline_Project",
        
    ) -> Dict[str, Any]:
        """
        Ingest an uploaded PDF, chunk it, summarize chunks, build a vector
        store, and return a structured summary of the run.
        """

        agent_service = AgentService()

        file_id = agent_service.get_collection_id(db, agent_id)
        temp_file_path: Optional[Path] = None

        try:
            temp_file_path = await self._persist_upload(file, file_id)
            logging.info(
                "Processing file_id=%s filename=%s project=%s",
                file_id, file.filename, project_name,
            )

            # --- Ingestion ---
            elements = self.data_ingestion.partition_document(str(temp_file_path))

            try:
                element_details = self._tail_elements(elements, count=5)
                uni_type, t_count = self._normalise_metadata(
                    *self.data_ingestion.get_elements_metadata(elements)
                )
            except:
                element_details = None
                uni_type = None
                t_count = None

            images, tables = self.data_ingestion.gather_media_data(elements)

            # --- Transformation ---
            chunks = self.data_transformer.create_chunks_by_title(elements)
            processed_chunks = self.data_transformer.summarize_chunks(chunks)

            json_path = self.data_transformer.export_chunks_to_json(
                processed_chunks, file_name=f"{file_id}.json"
            )
            self.data_transformer.create_vector_store(
                processed_chunks, persist_directory=f"{VECTOR_STORE_ROOT}/{file_id}"
            )

            return {
                "status": "success",
                "message": "Document processed successfully",
                "file_id": file_id,
                "project_name": project_name,
                "filename": file.filename,
                "atomic_elements": len(elements),
                "element_details": element_details,
                "unique_types": [str(t) for t in uni_type],
                "type_count": t_count,
                "total_chunks": len(chunks),
                "media_summary": {
                    "has_images": bool(images),
                    "has_tables": bool(tables),
                },
                "artifacts": {
                    "chunks_json": str(json_path) if json_path else None,
                    "vector_store": file_id,
                },
            }

        except CustomException:
            raise
        except Exception as exc:
            logging.error("Document processing failed for %s: %s", file.filename, exc)
            raise CustomException(exc, sys)
        finally:
            self._cleanup(temp_file_path)



    # ================================================================== #
    # RETRIEVAL
    # ================================================================== #


    def retrieve(
        self,
        file_id: str,
        query: str,
        k: int = 3,

    ) -> List[Any]:
        """
        Load the persisted vector store for ``file_id`` and return the
        top-``k`` ``Document`` objects (kept as Document, NOT dicts,
        because generate_answer needs ``doc.metadata['original_content']``).
        """

        persist_dir = "Database" / VECTOR_STORE_ROOT / file_id
        # print(Path(persist_dir))
        if not persist_dir.is_dir():
            raise CustomException(
                FileNotFoundError(f"No vector store found for file_id={file_id}"),
                sys,
            )

        try:
            db = self.data_transformer.load_vector_store(
                persist_directory=str(persist_dir)
            )
            retriever = db.as_retriever(search_kwargs={"k": k})
            return retriever.invoke(query)

        except Exception as exc:
            logging.error("Retrieval failed for %s: %s", file_id, exc)
            raise CustomException(exc, sys)




    
    def _tokenize(self, text: str) -> List[str]:
        """Simple whitespace + lowercase tokenizer for BM25."""
        return [t for t in text.lower().split() if t]


    ##############################
    # RRF - RECIPROCAL RANK FUSION
    ##############################
    def _rrf_fuse(
        self,
        ranked_lists: List[List[Document]],
        k: int = RRF_K,
    ) -> List[Document]:
        """
        Reciprocal Rank Fusion across multiple ranked lists of Documents.
        Each doc is keyed by (page_content, source metadata) to dedupe.
        """
        scores: dict[tuple, float] = {}
        doc_map: dict[tuple, Document] = {}

        for ranked in ranked_lists:
            for rank, doc in enumerate(ranked, start=1):
                key = (doc.page_content, str(doc.metadata.get("source", "")))
                k_int = int(k)
                # print(type(k_int), type(k))
                scores[key] = scores.get(key, 0.0) + 1.0 / (k_int + rank)
                doc_map.setdefault(key, doc)

        ordered_keys = sorted(scores, key=lambda x: scores[x], reverse=True)
        return [doc_map[key] for key in ordered_keys]



    #################
    # RERANKER
    ################
    def rerank_chunks(
        self,
        query: str,
        chunks: List[Any],
        top_n: int = 3,
        batch_size: int = 8  # Recommended to use smaller batches on CPU to avoid padding overhead[citation:10]
    ) -> List[Document]:
        """
        Rerank the retrieved chunks (Document objects).
        
        Args:
            query: Original user query.
            chunks: Candidate Document list returned from retrieve/retrieve_hybrid.
            top_n: Number of results to return after reranking.
            batch_size: Batch size for inference; using 8 on CPU usually provides better performance.
        
        Returns:
            Reranked top_n Document objects.
        """
        if not chunks:
            return []

        try:
            model = self._get_reranker()
            
            # 1. Construct "query-document" pairs
            # Use page_content directly; if your Document has special structure, you may need to adjust
            pairs = [[query, doc.page_content] for doc in chunks]
            
            # 2. Batch predict relevance scores
            scores = model.predict(pairs, batch_size=batch_size, show_progress_bar=False)
            
            # 3. Sort by score in descending order
            # Combine doc and score, then sort by score
            scored_docs = sorted(zip(chunks, scores), key=lambda x: x[1], reverse=True)
            
            # 4. Truncate to top_n and return the original Document objects
            reranked_docs = [doc for doc, _ in scored_docs[:top_n]]
            
            logging.info(f"Reranked {len(chunks)} chunks down to {len(reranked_docs)}.")
            return reranked_docs

        except Exception as exc:
            logging.error(f"Reranking failed: {exc}")
            # Degradation strategy: If reranking fails, return the first top_n from the original list
            return chunks[:top_n]


    
    def retrieve_hybrid(
        self,
        file_id: str,
        query: str,
        k: int = 3,
        keyword_filters: List[str] | None = None,
        candidate_k: int = 10,
    ) -> List[Any]:
        """
        Hybrid retrieval: vector similarity + BM25 keyword retrieval,
        fused with Reciprocal Rank Fusion (RRF).

        Args:
            file_id:         ID of the persisted vector store.
            query:           User query string.
            k:               Final number of docs to return.
            keyword_filters: Optional list of must-match keywords. If provided,
                            BM25 corpus is pre-filtered to docs whose content
                            contains AT LEAST ONE of these keywords.
            candidate_k:     How many candidates to pull from each retriever
                            before fusion.

        Returns:
            Top-`k` Document objects after RRF fusion.
        """
        
        persist_dir = "Database" / VECTOR_STORE_ROOT / file_id
        if not persist_dir.is_dir():
            raise CustomException(
                FileNotFoundError(f"No vector store found for Collection_id={file_id}"),
                sys,
            )

        try:
            db = self.data_transformer.load_vector_store(
                persist_directory=str(persist_dir)
            )

            # ---------- 1. Semantic retrieval ----------
            vector_retriever = db.as_retriever(
                search_kwargs={"k": candidate_k}
            )
            vector_docs: List[Document] = vector_retriever.invoke(query)

            # ---------- 2. Keyword (BM25) retrieval ----------
            # Pull a larger pool of docs from the store to form the BM25 corpus.
            # `db.get()` is cheap for Chroma/FAISS and returns all stored docs.
            all_docs = db.get(include=["documents", "metadatas"])
            raw_docs = all_docs.get("documents", []) or []
            raw_metas = all_docs.get("metadatas", []) or []

            corpus_docs: List[Document] = [
                Document(page_content=txt, metadata=meta or {})
                for txt, meta in zip(raw_docs, raw_metas)
            ]

            # Apply keyword filtering on the corpus, if requested.
            if keyword_filters:
                lowered = [kw.lower() for kw in keyword_filters]
                corpus_docs = [
                    d
                    for d in corpus_docs
                    if any(kw in d.page_content.lower() for kw in lowered)
                ]

            keyword_docs: List[Document] = []
            if corpus_docs:
                tokenized_corpus = [self._tokenize(d.page_content) for d in corpus_docs]
                bm25 = BM25Okapi(tokenized_corpus)
                bm25_scores = bm25.get_scores(self._tokenize(query))

                ranked = sorted(
                    zip(corpus_docs, bm25_scores),
                    key=lambda x: x[1],
                    reverse=True,
                )
                # Drop zero-score matches — they are irrelevant.
                keyword_docs = [d for d, s in ranked[:candidate_k] if s > 0]

            # ---------- 3. RRF fusion ----------
            if not keyword_docs:
                # No keyword signal → fall back to pure semantic results.
                return vector_docs[:k]

            fused = self._rrf_fuse([vector_docs, keyword_docs])
            return fused[:k]

        except Exception as exc:
            logging.error("Hybrid retrieval failed for %s: %s", file_id, exc)
            raise CustomException(exc, sys)









    # ================================================================== #
    # GENERATION — uses your existing multimodal generate_answer
    # ================================================================== #
    def answer(
        self,
        db: Session,
        agent_id: int,
        query: str,
        k: int = 3,
    ) -> Dict[str, Any]:
        """
        Full RAG: retrieve the top-k Documents and generate a multimodal
        answer using text + tables + images extracted from each chunk.
        """
        try:
            agent_service = AgentService()
            file_id = agent_service.get_collection_id(db, agent_id)
            
            rt_chunks = self.retrieve(file_id=file_id, query=query, k=k)
            answer_text = self.generate_answer(rt_chunks, query)
            return {
                "file_id": file_id,
                "query": query,
                "answer": answer_text,
                "sources": [self._doc_to_summary(doc) for doc in rt_chunks],
            }
        except CustomException:
            raise
        except Exception as exc:
            logging.error("Answer generation failed for %s: %s", file_id, exc)
            raise CustomException(exc, sys)

        
    def answer_hybrid_search(
        self,
        db: Session,
        agent_id: int,
        query: str,
        k: int = 3,
        keyword_filter: List[str] | None = None,
        candidate_k: int = 10
    ) -> Dict[str, Any]:
        """
        Full RAG: retrieve the top-k Documents and generate a multimodal
        answer using text + tables + images extracted from each chunk.
        """
        try:
            agent_service = AgentService()
            file_id = agent_service.get_collection_id(db, agent_id)
            
            candidate_docs = self.retrieve_hybrid(file_id=file_id, query=query, k=k, keyword_filters=keyword_filter, candidate_k=candidate_k)
            final_docs = self.rerank_chunks(query, candidate_docs, k)

            answer_text = self.generate_answer(final_docs, query)
            return {
                "file_id": file_id,
                "query": query,
                "answer": answer_text,
                "sources": [self._doc_to_summary(doc) for doc in final_docs],
            }
        except CustomException:
            raise
        except Exception as exc:
            logging.error("Answer generation failed for %s: %s", file_id, exc)
            raise CustomException(exc, sys)



    # ------------------------------------------------------------------ #
    # Your multimodal prompt + generation (moved verbatim, with fixes)
    # ------------------------------------------------------------------ #
    # def generate_answer(self, rt_chunks: List[Any], query: str) -> str:
    #     """Generate the final answer using multi-model content from chunks."""
    #     try:
    #         # llm_model = ChatOllama(
    #         #     model="deepseek-v3.1:671b-cloud",
    #         #     temperature=0,
    #         # )
    #         llm_model = self._get_llm_model()

    #         prompt_txt = (
    #             "Based on the following documents, please answer this question: "
    #             f"{query}\nCONTENT TO ANALYZE:\n"
    #         )

    #         for i, chunk in enumerate(rt_chunks):
    #             prompt_txt += f"---Document {i + 1} ----\n"

    #             if "original_content" in chunk.metadata:
    #                 original_data = json.loads(chunk.metadata["original_content"])

    #                 raw_txt = original_data.get("raw_text", "")
    #                 if raw_txt:
    #                     prompt_txt += f"TEXT: \n{raw_txt}\n\n"

    #                 tables_html = original_data.get("tables_html", [])
    #                 if tables_html:
    #                     prompt_txt += "TABLES:\n"
    #                     for j, table in enumerate(tables_html):
    #                         prompt_txt += f"Table {j + 1}:\n{table}\n\n"

    #             prompt_txt += "\n"

    #         prompt_txt += (
    #             "Please provide a clear, comprehensive answer using the text, "
    #             "tables and images above. If the document doesn't contain "
    #             "sufficient information to answer the question, say "
    #             '"I don\'t have enough information to answer that question '
    #             'based on the provided documents."\n\nANSWER:'
    #         )

    #         message_content: List[Dict[str, Any]] = [
    #             {"type": "text", "text": prompt_txt}
    #         ]

    #         for chunk in rt_chunks:
    #             if "original_content" in chunk.metadata:
    #                 original_data = json.loads(chunk.metadata["original_content"])
    #                 for image in original_data.get("images_base64", []):
    #                     message_content.append({
    #                         "type": "image_url",
    #                         "image_url": {"url": f"data:image/jpeg;base64, {image}"},
    #                     })

    #         message = HumanMessage(content=message_content)

    #         try:
    #             p = export_token_count_message_to_json(message=message)
    #         except Exception as e:
    #             logging.error("Export failed: %s", e)

    #         response = llm_model.invoke([message])
    #         return response.content

    #     except Exception as exc:
    #         logging.error("Answer generation failed: %s", exc)
    #         return "Sorry, I encountered an error while generating the answer"


    def generate_answer(self, rt_chunks: List[Any], query: str) -> str:
        """Generate the final answer using multi-model content from chunks."""
        try:
            if not rt_chunks:
                return (
                    "I don't have enough information to answer that question "
                    "based on the provided documents."
                )

            llm_model = self._get_llm_model()
            supports_vision = bool(getattr(self, "supports_vision", _SUPPORTS_VISION_ENV))

            # --- Parse original_content once, cache per chunk ---
            parsed_originals: List[Dict[str, Any]] = []
            for chunk in rt_chunks:
                original_data: Dict[str, Any] = {}
                if "original_content" in chunk.metadata:
                    try:
                        original_data = json.loads(chunk.metadata["original_content"])
                    except (TypeError, ValueError) as parse_exc:
                        logging.warning(
                            "Failed to parse original_content for chunk: %s", parse_exc
                        )
                        original_data = {}
                parsed_originals.append(original_data)

            # --- Build the text prompt ---
            prompt_txt = (
                "Based on the following documents, please answer this question: "
                f"{query}\nCONTENT TO ANALYZE:\n"
            )

            for i, original_data in enumerate(parsed_originals):
                prompt_txt += f"---Document {i + 1} ----\n"

                raw_txt = original_data.get("raw_text", "")
                if raw_txt:
                    prompt_txt += f"TEXT: \n{raw_txt}\n\n"

                tables_html = original_data.get("tables_html", []) or []
                if tables_html:
                    prompt_txt += "TABLES:\n"
                    for j, table in enumerate(tables_html):
                        prompt_txt += f"Table {j + 1}:\n{table}\n\n"

                # Only mention images in the prompt if we will actually send them
                if supports_vision:
                    images = original_data.get("images_base64", []) or []
                    if images:
                        prompt_txt += (
                            f"IMAGES: {len(images)} image(s) attached for this document.\n\n"
                        )

                prompt_txt += "\n"

            if supports_vision:
                prompt_txt += (
                    "Please provide a clear, comprehensive answer using the text, "
                    "tables and images above. If the document doesn't contain "
                    "sufficient information to answer the question, say "
                    '"I don\'t have enough information to answer that question '
                    'based on the provided documents."\n\nANSWER:'
                )
            else:
                prompt_txt += (
                    "Please provide a clear, comprehensive answer using the text "
                    "and tables above. If the document doesn't contain "
                    "sufficient information to answer the question, say "
                    '"I don\'t have enough information to answer that question '
                    'based on the provided documents."\n\nANSWER:'
                )

            # --- Build the message (string for text-only, parts list for vision) ---
            if supports_vision:
                message_content: List[Dict[str, Any]] = [
                    {"type": "text", "text": prompt_txt}
                ]
                for original_data in parsed_originals:
                    for image in original_data.get("images_base64", []) or []:
                        if not image:
                            continue
                        mime = self._detect_image_mime(image)
                        # NOTE: no space after the comma in the data URL
                        message_content.append(
                            {
                                "type": "image_url",
                                "image_url": {"url": f"data:{mime};base64,{image}"},
                            }
                        )
                message = HumanMessage(content=message_content)
            else:
                message = HumanMessage(content=prompt_txt)

            # --- Optional token-count export (non-fatal) ---
            # try:
            #     export_token_count_message_to_json(message=message)
            # except Exception as export_exc:  # noqa: BLE001
            #     logging.error(
            #         "Export failed: %s", export_exc, exc_info=True
            #     )

            response = llm_model.invoke([message])
            return response.content

        except Exception as exc:  # noqa: BLE001
            logging.error(
                "Answer generation failed: %s", exc, exc_info=True
            )
            return "Sorry, I encountered an error while generating the answer"








    async def answer_stream(
        self,
        db: Session,
        agent_id: int,
        query: str,
        k: int = 3,
    ) -> AsyncGenerator[str, None]:
        """
        Full RAG (retrieve → stream generation).
        Yields SSE-formatted ``data: ...\\n\\n`` frames.
        """
        import json as _json

        # 1. Retrieval (unchanged — fast, non-streaming)
        try:
            agent_service = AgentService()
            file_id = agent_service.get_collection_id(db, agent_id)
            
            rt_chunks = self.retrieve(file_id=file_id, query=query, k=k)
        except CustomException as exc:
            yield f"event: error\ndata: {_json.dumps({'error': str(exc)})}\n\n"
            return

        # 2. Emit a metadata frame with sources BEFORE the answer
        sources = [self._doc_to_summary(doc) for doc in rt_chunks]
        yield f"event: sources\ndata: {_json.dumps(sources)}\n\n"

        # 3. Stream generation tokens
        for delta in self.generate_answer_stream(rt_chunks, query):
            # SSE requires escaping newlines within data frames
            # safe = delta.replace("\n", "\\n")
            yield f"event: token\ndata: {_json.dumps(delta)}\n\n"

        # 4. Terminator
        yield "event: done\ndata: {}\n\n"



    async def answer_stream_hybrid_search(
        self,
        db: Session,
        agent_id: int,
        query: str,
        k: int = 3,
        keyword_filter: List[str] | None = None,
        candidate_k: int = 10,
    ) -> AsyncGenerator[str, None]:
        """
        Full RAG (retrieve → stream generation).
        Yields SSE-formatted ``data: ...\\n\\n`` frames.
        """
        import json as _json

        # 1. Retrieval (unchanged — fast, non-streaming)
        try:
            agent_service = AgentService()
            file_id = agent_service.get_collection_id(db, agent_id)
            
            # rt_chunks = self.retrieve(file_id=file_id, query=query, k=k)
            candidate_docs = self.retrieve_hybrid(file_id=file_id, query=query, k=k, keyword_filters=keyword_filter, candidate_k=candidate_k)
            
            final_docs = self.rerank_chunks(query, candidate_docs, k)


        except CustomException as exc:
            yield f"event: error\ndata: {_json.dumps({'error': str(exc)})}\n\n"
            return

        # 2. Emit a metadata frame with sources BEFORE the answer
        sources = [self._doc_to_summary(doc) for doc in final_docs]
        yield f"event: sources\ndata: {_json.dumps(sources)}\n\n"

        # 3. Stream generation tokens
        for delta in self.generate_answer_stream(final_docs, query):
            # SSE requires escaping newlines within data frames
            # safe = delta.replace("\n", "\\n")
            yield f"event: token\ndata: {_json.dumps(delta)}\n\n"

        # 4. Terminator
        yield "event: done\ndata: {}\n\n"
    
    
    
    
        
    
        # ------------------------------------------------------------------ #
        # Your multimodal prompt + generation (moved verbatim, with fixes)
        # ------------------------------------------------------------------ #
    def generate_answer_stream(self, rt_chunks: List[Any], query: str) -> Iterator[str]:
        """
        Streaming variant of generate_answer.
        Yields text deltas as they arrive from ChatOllama.
        """
        try:
            if not rt_chunks:
                return (
                    "I don't have enough information to answer that question "
                    "based on the provided documents."
                )

            llm_model = self._get_llm_model()
            supports_vision = bool(getattr(self, "supports_vision", _SUPPORTS_VISION_ENV))

            # --- Parse original_content once, cache per chunk ---
            parsed_originals: List[Dict[str, Any]] = []
            for chunk in rt_chunks:
                original_data: Dict[str, Any] = {}
                if "original_content" in chunk.metadata:
                    try:
                        original_data = json.loads(chunk.metadata["original_content"])
                    except (TypeError, ValueError) as parse_exc:
                        logging.warning(
                            "Failed to parse original_content for chunk: %s", parse_exc
                        )
                        original_data = {}
                parsed_originals.append(original_data)

            # --- Build the text prompt ---
            prompt_txt = (
                "Based on the following documents, please answer this question: "
                f"{query}\nCONTENT TO ANALYZE:\n"
            )

            for i, original_data in enumerate(parsed_originals):
                prompt_txt += f"---Document {i + 1} ----\n"

                raw_txt = original_data.get("raw_text", "")
                if raw_txt:
                    prompt_txt += f"TEXT: \n{raw_txt}\n\n"

                tables_html = original_data.get("tables_html", []) or []
                if tables_html:
                    prompt_txt += "TABLES:\n"
                    for j, table in enumerate(tables_html):
                        prompt_txt += f"Table {j + 1}:\n{table}\n\n"

                # Only mention images in the prompt if we will actually send them
                if supports_vision:
                    images = original_data.get("images_base64", []) or []
                    if images:
                        prompt_txt += (
                            f"IMAGES: {len(images)} image(s) attached for this document.\n\n"
                        )

                prompt_txt += "\n"

            if supports_vision:
                prompt_txt += (
                    "Please provide a clear, comprehensive answer using the text, "
                    "tables and images above. If the document doesn't contain "
                    "sufficient information to answer the question, say "
                    '"I don\'t have enough information to answer that question '
                    'based on the provided documents."\n\nANSWER:'
                )
            else:
                prompt_txt += (
                    "Please provide a clear, comprehensive answer using the text "
                    "and tables above. If the document doesn't contain "
                    "sufficient information to answer the question, say "
                    '"I don\'t have enough information to answer that question '
                    'based on the provided documents."\n\nANSWER:'
                )

            # --- Build the message (string for text-only, parts list for vision) ---
            if supports_vision:
                message_content: List[Dict[str, Any]] = [
                    {"type": "text", "text": prompt_txt}
                ]
                for original_data in parsed_originals:
                    for image in original_data.get("images_base64", []) or []:
                        if not image:
                            continue
                        mime = self._detect_image_mime(image)
                        # NOTE: no space after the comma in the data URL
                        message_content.append(
                            {
                                "type": "image_url",
                                "image_url": {"url": f"data:{mime};base64,{image}"},
                            }
                        )
                message = HumanMessage(content=message_content)
            else:
                message = HumanMessage(content=prompt_txt)

            # ---- the ONLY real change: .stream() instead of .invoke() ----
            for piece in llm_model.stream([message]):
                # LangChain chunk objects expose .content for the text delta
                text = getattr(piece, "content", "")
                if text:
                    yield text

        except Exception as exc:
            logging.error("Streaming generation failed: %s", exc)
            yield "\n[error: generation failed]"














    # ================================================================== #
    # HELPERS
    # ================================================================== #
    @staticmethod
    def _doc_to_summary(doc: Any) -> Dict[str, Any]:
        """Trim a chunk Document to a lightweight response summary."""
        meta = dict(doc.metadata or {})
        # Drop the heavy original_content blob from the API response
        meta.pop("original_content", None)
        return {
            "content": doc.page_content,
            "metadata": meta,
        }

    # @staticmethod
    # def _truthy(value: str) -> bool:
    #     return str(value).strip().lower() in {"1", "true", "yes", "y", "on"}

    @staticmethod
    def _detect_image_mime(b64: str) -> str:
        """Best-effort mime detection from a base64 payload header."""
        if not b64:
            return "image/jpeg"
        head = b64[:12]
        if head.startswith("/9j/"):
            return "image/jpeg"
        if head.startswith("iVBORw0KGgo"):
            return "image/png"
        if head.startswith("R0lGOD"):
            return "image/gif"
        if head.startswith("UklGR"):
            return "image/webp"
        return "image/jpeg"

    @staticmethod
    def _generate_file_id() -> str:
        return f"doc_{uuid.uuid4().hex}"

    @staticmethod
    async def _persist_upload(file: UploadFile, file_id: str) -> Path:
        suffix = Path(file.filename or "").suffix or ".pdf"
        target = TEMP_UPLOAD_DIR / f"{file_id}{suffix}"
        with target.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return target

    @staticmethod
    def _serialise_element(el: Any) -> Dict[str, Any]:
        if hasattr(el, "to_dict") and callable(el.to_dict):
            return el.to_dict()
        if hasattr(el, "as_dict") and callable(el.as_dict):
            return el.as_dict()
        return {
            "element_id": getattr(el, "id", None),
            "type": type(el).__name__,
            "text": getattr(el, "text", None),
            "metadata": dict(getattr(el, "metadata", {}) or {}),
        }

    @classmethod
    def _tail_elements(
        cls, elements: List[Any], count: int = 5
    ) -> List[Dict[str, Any]]:
        if not elements:
            return []
        start = max(len(elements) - count, 0)
        return [cls._serialise_element(el) for el in elements[start:]]

    @staticmethod
    def _normalise_metadata(uni_type, t_count):
        if isinstance(t_count, Counter):
            t_count = dict(t_count)
        if isinstance(uni_type, set):
            uni_type = list(uni_type)
        return uni_type, t_count

    @staticmethod
    def _cleanup(path: Optional[Path]) -> None:
        if path and path.exists():
            try:
                path.unlink()
                logging.info("Removed temporary file: %s", path)
            except OSError as exc:
                logging.warning("Could not remove temp file %s: %s", path, exc)
