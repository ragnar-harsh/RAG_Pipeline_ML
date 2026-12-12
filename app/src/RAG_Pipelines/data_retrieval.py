import sys
import os


from pathlib import Path
from typing import Any, List, Tuple
from dataclasses import dataclass


from langchain_core.documents import Document
from sentence_transformers import CrossEncoder
from langchain_chroma import Chroma
from rank_bm25 import BM25Okapi

from app.src.RAG_Pipelines.data_transformation import DataTransformation

from app.src.Guardrails.guardrail_adapters import get_pipeline, check_documents, chunks_by_id
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext

from app.src.exception import CustomException
from app.src.logger import logging



from dotenv import load_dotenv

load_dotenv()

# def _truthy(value: str) -> bool:
#     return str(value).strip().lower() in {"1", "true", "yes", "y", "on"}

TEMP_UPLOAD_DIR = Path(os.getenv('DOC_UPLOAD_PATH', './temp_uploads'))
TEMP_UPLOAD_DIR.mkdir(exist_ok=True)

VECTOR_STORE_ROOT = Path(os.getenv("VECTOR_DB_ENDPOINT", "./vector_store"))
VECTOR_STORE_ROOT.mkdir(exist_ok=True)
# _SUPPORTS_VISION_ENV = _truthy(os.getenv("LLM_SUPPORTS_VISION", "false"))


os.environ['GROQ_API_KEY'] = os.getenv('GROQ_API_KEY')

RRF_K = os.getenv("RRF_K", 60)
RERANKER_MODEL_NAME = os.getenv('RERANKER_MODEL_NAME')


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
        # pass
        # self.data_transformation_config = DataTransformation()
        self.data_transformer = DataTransformation()



    
    
    def _tokenize(self, text: str) -> List[str]:
        """Simple whitespace + lowercase tokenizer for BM25."""
        return [t for t in text.lower().split() if t]


    def _get_reranker(self):
        global _RERANKER_MODEL
        if _RERANKER_MODEL is None:
            # Note: Using a lightweight model here to balance speed and performance
            _RERANKER_MODEL = CrossEncoder(RERANKER_MODEL_NAME)
        return _RERANKER_MODEL


    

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
                embedding_function = self.data_transformer._get_embedding_model()
    
            # print('=========================' + persist_directory + "======================")
    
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

        persist_dir = VECTOR_STORE_ROOT / file_id
        print(Path(persist_dir))
        if not persist_dir.is_dir():
            raise CustomException(
                FileNotFoundError(f"No vector store found for file_id={file_id}"),
                sys,
            )

        try:
            db = self.load_vector_store(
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
    # def rerank_chunks(
    #     self,
    #     query: str,
    #     chunks: List[Any],
    #     top_n: int = 3,
    #     batch_size: int = 8  # Recommended to use smaller batches on CPU to avoid padding overhead[citation:10]
    # ) -> List[Document]:
    #     """
    #     Rerank the retrieved chunks (Document objects).
        
    #     Args:
    #         query: Original user query.
    #         chunks: Candidate Document list returned from retrieve/retrieve_hybrid.
    #         top_n: Number of results to return after reranking.
    #         batch_size: Batch size for inference; using 8 on CPU usually provides better performance.
        
    #     Returns:
    #         Reranked top_n Document objects.
    #     """
    #     if not chunks:
    #         return []

    #     try:
    #         model = self._get_reranker()
            
    #         # 1. Construct "query-document" pairs
    #         # Use page_content directly; if your Document has special structure, you may need to adjust
    #         pairs = [[query, doc.page_content] for doc in chunks]
            
    #         # 2. Batch predict relevance scores
    #         scores = model.predict(pairs, batch_size=batch_size, show_progress_bar=False)
            
    #         # 3. Sort by score in descending order
    #         # Combine doc and score, then sort by score
    #         scored_docs = sorted(zip(chunks, scores), key=lambda x: x[1], reverse=True)
            
    #         # 4. Truncate to top_n and return the original Document objects
    #         reranked_docs = [doc for doc, _ in scored_docs[:top_n]]
            
    #         logging.info(f"Reranked {len(chunks)} chunks down to {len(reranked_docs)}.")
    #         return reranked_docs

    #     except Exception as exc:
    #         logging.error(f"Reranking failed: {exc}")
    #         # Degradation strategy: If reranking fails, return the first top_n from the original list
    #         return chunks[:top_n]



    def rerank_chunks(
        self,
        query: str,
        chunks: List[Any],
        top_n: int = 3,
        batch_size: int = 8,
        request_id: str | None = None,          # <-- NEW
        query_ctx: QueryContext | None = None
    ) -> List[Document]:
        if not chunks:
            return []

        pipe = get_pipeline()

        try:
            model = self._get_reranker()
            pairs = [[query, doc.page_content] for doc in chunks]
            scores = model.predict(pairs, batch_size=batch_size, show_progress_bar=False)

            # Build (doc, score) but key by the same tuple RRF uses
            by_id = chunks_by_id(chunks)
            key_of = lambda d: d.page_content + "::" + str((d.metadata or {}).get("source", ""))

            ranked_pairs: List[Tuple[str, float]] = [
                (key_of(doc), float(score)) for doc, score in zip(chunks, scores)
            ]

            # ==================== GUARDRAIL: RERANKER SAFETY ====================
            safe_ranked = pipe.safe_rerank(ranked_pairs, by_id, request_id=request_id)
            reranked_docs = [by_id[k] for k, _ in safe_ranked[:top_n]]
            # ===================================================================

            logging.info("Reranked %d chunks down to %d (post-guardrail).",
                         len(chunks), len(reranked_docs))
            return reranked_docs

        except Exception as exc:
            logging.error("Reranking failed: %s", exc)
            return chunks[:top_n]


    
    # def retrieve_hybrid(
    #     self,
    #     file_id: str,
    #     query: str,
    #     k: int = 3,
    #     keyword_filters: List[str] | None = None,
    #     candidate_k: int = 10,
    # ) -> List[Any]:
    #     """
    #     Hybrid retrieval: vector similarity + BM25 keyword retrieval,
    #     fused with Reciprocal Rank Fusion (RRF).

    #     Args:
    #         file_id:         ID of the persisted vector store.
    #         query:           User query string.
    #         k:               Final number of docs to return.
    #         keyword_filters: Optional list of must-match keywords. If provided,
    #                         BM25 corpus is pre-filtered to docs whose content
    #                         contains AT LEAST ONE of these keywords.
    #         candidate_k:     How many candidates to pull from each retriever
    #                         before fusion.

    #     Returns:
    #         Top-`k` Document objects after RRF fusion.
    #     """
        
    #     persist_dir = VECTOR_STORE_ROOT / file_id
    #     if not persist_dir.is_dir():
    #         raise CustomException(
    #             FileNotFoundError(f"No vector store found for Collection_id={file_id}"),
    #             sys,
    #         )

    #     try:
    #         db = self.data_transformer.load_vector_store(
    #             persist_directory=str(persist_dir)
    #         )

    #         # ---------- 1. Semantic retrieval ----------
    #         vector_retriever = db.as_retriever(
    #             search_kwargs={"k": candidate_k}
    #         )
    #         vector_docs: List[Document] = vector_retriever.invoke(query)

    #         # ---------- 2. Keyword (BM25) retrieval ----------
    #         # Pull a larger pool of docs from the store to form the BM25 corpus.
    #         # `db.get()` is cheap for Chroma/FAISS and returns all stored docs.
    #         all_docs = db.get(include=["documents", "metadatas"])
    #         raw_docs = all_docs.get("documents", []) or []
    #         raw_metas = all_docs.get("metadatas", []) or []

    #         corpus_docs: List[Document] = [
    #             Document(page_content=txt, metadata=meta or {})
    #             for txt, meta in zip(raw_docs, raw_metas)
    #         ]

    #         # Apply keyword filtering on the corpus, if requested.
    #         if keyword_filters:
    #             lowered = [kw.lower() for kw in keyword_filters]
    #             corpus_docs = [
    #                 d
    #                 for d in corpus_docs
    #                 if any(kw in d.page_content.lower() for kw in lowered)
    #             ]

    #         keyword_docs: List[Document] = []
    #         if corpus_docs:
    #             tokenized_corpus = [self._tokenize(d.page_content) for d in corpus_docs]
    #             bm25 = BM25Okapi(tokenized_corpus)
    #             bm25_scores = bm25.get_scores(self._tokenize(query))

    #             ranked = sorted(
    #                 zip(corpus_docs, bm25_scores),
    #                 key=lambda x: x[1],
    #                 reverse=True,
    #             )
    #             # Drop zero-score matches — they are irrelevant.
    #             keyword_docs = [d for d, s in ranked[:candidate_k] if s > 0]

    #         # ---------- 3. RRF fusion ----------
    #         if not keyword_docs:
    #             # No keyword signal → fall back to pure semantic results.
    #             return vector_docs[:k]

    #         fused = self._rrf_fuse([vector_docs, keyword_docs])
    #         return fused[:k]

    #     except Exception as exc:
    #         logging.error("Hybrid retrieval failed for %s: %s", file_id, exc)
    #         raise CustomException(exc, sys)



    def retrieve_hybrid(
        self,
        file_id: str,
        query: str,
        k: int = 3,
        keyword_filters: List[str] | None = None,
        candidate_k: int = 10,
        request_id: str | None = None,          # <-- NEW
        query_ctx: QueryContext | None = None
    ) -> List[Any]:
        persist_dir = VECTOR_STORE_ROOT / file_id
        if not persist_dir.is_dir():
            raise CustomException(
                FileNotFoundError(f"No vector store found for Collection_id={file_id}"),
                sys,
            )

        pipe = get_pipeline()
        audit = AuditLogger("RetrieveHybrid", "retrieval", request_id, query=query_ctx)

        try:
            db = self.load_vector_store(
                persist_directory=str(persist_dir)
            )

            # ---------- 1. Semantic retrieval ----------
            vector_retriever = db.as_retriever(search_kwargs={"k": candidate_k})
            vector_docs: List[Document] = vector_retriever.invoke(query)

            # ---------- 2. Keyword (BM25) retrieval ----------
            all_docs = db.get(include=["documents", "metadatas"])
            raw_docs = all_docs.get("documents", []) or []
            raw_metas = all_docs.get("metadatas", []) or []

            corpus_docs: List[Document] = [
                Document(page_content=txt, metadata=meta or {})
                for txt, meta in zip(raw_docs, raw_metas)
            ]

            if keyword_filters:
                lowered = [kw.lower() for kw in keyword_filters]
                corpus_docs = [
                    d for d in corpus_docs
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
                keyword_docs = [d for d, s in ranked[:candidate_k] if s > 0]

            if not keyword_docs:
                selected = vector_docs[:k]
            else:
                fused = self._rrf_fuse([vector_docs, keyword_docs])
                selected = fused[:k]

            # ==================== GUARDRAIL: JOINT SAFETY FILTER ====================
            # Build the union of candidate pools, filter jointly, then reorder.
            all_candidates = vector_docs + keyword_docs
            by_id = chunks_by_id(all_candidates)

            bm25_ids = {
                (d.page_content + "::" + str((d.metadata or {}).get("source", "")))
                for d in keyword_docs
            }
            vec_ids = {
                (d.page_content + "::" + str((d.metadata or {}).get("source", "")))
                for d in vector_docs
            }
            kept_ids = pipe.filter_joint(bm25_ids, vec_ids, by_id, request_id=request_id)
            selected = [
                d for d in selected
                if (d.page_content + "::" + str((d.metadata or {}).get("source", "")))
                in kept_ids
            ]

            # ==================== GUARDRAIL: PROVENANCE ====================
            selected = check_documents(selected, request_id=request_id)
            # =======================================================================

            audit.pass_(kept=len(selected))
            return selected

        except Exception as exc:
            logging.error("Hybrid retrieval failed for %s: %s", file_id, exc)
            audit.error(exc)
            raise CustomException(exc, sys)


