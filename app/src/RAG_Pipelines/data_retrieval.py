import shutil
import sys
import uuid
import os
import json


from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Optional, AsyncGenerator, Iterator
from dataclasses import dataclass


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
from langchain_chroma import Chroma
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







@dataclass
class DataRetrievalConfig:
    pass
    # self.transformation




class DataRetrieval:

    def __init__(self):
        pass
        # self.data_transformation_config = DataTransformation()



    
    
    def _tokenize(self, text: str) -> List[str]:
        """Simple whitespace + lowercase tokenizer for BM25."""
        return [t for t in text.lower().split() if t]


    

    def load_vector_store(
            self,
            persist_directory: str,
            embedding_function=None,
        ) -> Chroma:
            """
            Reopen a persisted Chroma vector store written by ``create_vector_store``.
    
            ``persist_directory`` should match the ``file_id`` used during ingestion.
            """
            if embedding_function is None:
                # Must be the SAME embedding model used at ingest time.
                embedding_function = self._get_embedding_model()
    
            print('=========================' + persist_directory + "======================")
    
            return Chroma(
                persist_directory=persist_directory,
                embedding_function=embedding_function,
            )


        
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

    
