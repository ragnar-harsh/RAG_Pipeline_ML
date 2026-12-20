import os
import sys
from dataclasses import dataclass
from typing import List
import json

from pathlib import Path

from app.src.exception import CustomException
from app.src.logger import logging

from unstructured.chunking.title import chunk_by_title
# from langchain_ollama import ChatOllama
from langchain.messages import HumanMessage
from langchain_core.documents import Document
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain_groq import ChatGroq
# from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv

load_dotenv()

os.environ['GROQ_API_KEY'] = os.getenv('GROQ_API_KEY')




@dataclass
class DataTransformationConfig:
    pass
    # self.transformation




# class DataTransformation:

#     def __init__(self, model_name: str = "sentence-transformers/all-MiniLM-L6-v2") -> None:
#         self.embedding_model = HuggingFaceEmbeddings(model_name=model_name)
#         # pass
#         # self.data_transformation_config = DataTransformation()
class DataTransformation:

    def __init__(self, eb_model_name: str | None = None) -> None:
        resolved_model = (
            eb_model_name
            or os.getenv("EMBEDDING_MODEL_NAME")
            or "sentence-transformers/all-MiniLM-L6-v2"
        )
        self.embedding_model = HuggingFaceEmbeddings(model_name=resolved_model)
        # self.embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

        # resolved_llm_model = (
        #     llm_model
        #     or os.getenv("LLM_MODEL_NAME")S
        #     or "deepseek-v3.1:681b-cloud"
        # )
        # self.llm_model = resolved_llm_model
        # print("===============" + os.environ.get("GROQ_API_KEY") + "=====================")

        self.llm_model = ChatGroq(
            model=os.getenv("LLM_MODEL_NAME") or "meta-llama/llama-prompt-guard-2-86m",
            temperature=os.getenv("TEMPERATURE"),
            max_retries=os.getenv("MAX_RETRIES")
        )

        self.max_chars = os.getenv('MAX_CHARS')
        self.new_chunks_after = os.getenv('NEW_CHUNK_AFTER')
        self.merge_chunks_under = os.getenv('MERGE_CHUNKS_UNDER')
    
    def _get_embedding_model(self):
        return self.embedding_model
    
    def _get_llm_model(self):
        return self.llm_model

    


    def create_chunks_by_title(self, elements, max_chars = 3000, new_chunk_start_after = 2400, merge_chunks_under_chars = 500 ):
        """Creating Intelligent chunks using title based strategy"""

        try:
            logging.info(f'Creating Intelligent chunks using title based strategy || {len(elements)} Elements || {max_chars} || {new_chunk_start_after} || {merge_chunks_under_chars}')

            chunks = chunk_by_title(
                elements, # The Parsed PDF elements from previous step
                max_characters=max_chars, # Hard Limit - Never exceeds 3000 character per chunk
                new_after_n_chars=new_chunk_start_after, # Try to start new Chunk after N chars (2400)
                combine_text_under_n_chars=merge_chunks_under_chars # Merge tiny chunks under 500 chars
            )
            # chunks = chunk_by_title(
            #     elements, # The Parsed PDF elements from previous step
            #     max_characters=self.max_chars or max_chars, # Hard Limit - Never exceeds 3000 character per chunk
            #     new_after_n_chars=self.new_chunks_after or new_chunk_start_after, # Try to start new Chunk after N chars (2400)
            #     combine_text_under_n_chars=self.merge_chunks_under or merge_chunks_under_chars # Merge tiny chunks under 500 chars
            # )

            logging.info(f"=== Created: {len(chunks)} Chunks ===")

            return chunks
        
        except Exception as e:
            raise CustomException(e, sys)




    def get_chunk_detail(self, chunks, idx):
        '''Find Chunk details through Index'''
        try:
            # pass
            return chunks[idx].to_dict()

        except IndexError as e:
            logging.error(e)
        except Exception as e:
            raise CustomException(e, sys)




    def seperate_content_types(self, chunk):
        """Analyze what type of content are in a Chunk"""

        try:

            content_data = {
                'text': chunk.text,
                'tables': [],
                'images': [],
                'types': ['text']
            }

            # Check for tables and images in original elements
            if hasattr(chunk, 'metadata') and hasattr(chunk.metadata, 'orig_elements'):
                for element in chunk.metadata.orig_elements:
                    element_type = type(element).__name__

                    # Handle Tables
                    if element_type == 'Table':
                        content_data['types'].append('table')
                        table_html = getattr(element.metadata, 'text_as_html', element.text)
                        content_data['tables'].append(table_html)

                    # Handle Images
                    elif element_type == 'Image':
                        if hasattr(element, 'metadata') and hasattr(element.metadata, 'image_base64'):
                            content_data['types'].append('image')
                            content_data['images'].append(element.metadata.image_base64)

            content_data['types'] = list(set(content_data['types']))
            return content_data
        
        except Exception as e:
            logging.error(e)
            raise CustomException(e, sys)




    def create_AI_enhanced_summary(self, text: str, tables: List[str], images: List[str]) -> str:
        """Create AI Enhanced Summary for Mixed Content"""

        try:

            # llm_model = ChatOllama(
            #     model=self._get_llm_model(),
            #     temperature=temp
            # )

            llm_model = self._get_llm_model()

            prompt_text = f"""You are creating a searchable description for document content retrieval.
            
            CONTENT TO ANALYZE:
            TEXT CONTENT:
            {text}
            """

            # Add tables if Present

            if tables:
                prompt_text += "TABLES:\n"

                for i, table in enumerate(tables):
                    prompt_text += f"Table {i+1}: \n{table}\n\n"

                    prompt_text += """
                    YOUR TASK:
                    Generate a comprehensive, searchable description that covers:

                    1. Key facts, numbers and data points from text and tables
                    2. Main topics & concepts discussed
                    3. Questions this content could answer
                    4. Visual content analysis (charts, diagrams, patterns in images)
                    5. Alternative search terms users might use

                    Make it detailed and searchable - prioritize findability over brevity.

                    SEARCHABLE DESCRIPTION:
                    """

            # Build message content starting with text
            message_content = [{'type': 'text', 'text': prompt_text}]

            # Add Images to the message
            if images:
                for image in images:
                    message_content.append({
                        'type': 'image_url',
                        'image_url': {'url': f"data:image/jpeg;base64,{image}"}
                    })
            
            message = HumanMessage(content=message_content)

            response = llm_model.invoke(message)
            return response.content
        
        except Exception as ex:
            logging.warning(f"AI Summary Failed: {ex}")


            # Fallback to Simple Summary
            summary = f"{text[:300]}..."

            if tables:
                summary += f" [Contains {len(tables)} table(s)]"
            if images:
                summary += f" [Containes {len(images)} image(s)]"

            return summary
    




    def summarize_chunks(self, chunks, doc_id, source_name):
        """Process All Chunks with AI Summaries"""
        logging.info("Processing Chunks with AI Summaries")

        try:
            langchain_documents = []

            total_chunks = len(chunks)

            for i, chunk in enumerate(chunks):
                current_chunk = i + 1
                logging.info(f">>  Processing Chunk  {current_chunk}/{total_chunks} -----------")

                # Analyze Chunk Content
                content_data = self.seperate_content_types(chunk)

                # Debug prints
                logging.info(f"------->>  Types Found: {content_data['types']} ------------")
                logging.info(f"------->>  Tables: {len(content_data['tables'])} Tables ------------")
                logging.info(f"------->>  Images: {len(content_data['images'])} Images ------------")

                # Create AI-Enhanced Summary if Chunk has Tables & Images
                if content_data['tables'] or content_data['images']:
                    logging.info(f"-------->> Creating AI summary for Mixed Content...")

                    try:
                        enhanced_content = self.create_AI_enhanced_summary(
                            content_data['text'],
                            content_data['tables'],
                            content_data['images'],
                        )

                        logging.info(f"------->> AI Summary Created Successfully")
                        logging.info(f"------->> Enhanced Content Preview: {enhanced_content[:200]}...")

                    except Exception as e:
                        logging.info(f"AI Summary Failed...")
                        enhanced_content = content_data['text']

                # If chunk does not have any Table or Image
                else:
                    logging.info(f"------->> Using only raw Text (No Tables/Images)")
                    enhanced_content = content_data['text']

                
                # Create LangChain Document with Rich Metadata
                # doc = Document(
                #     page_content=enhanced_content,
                #     metadata = {
                #         "original_content": json.dumps({
                #             "raw_text": content_data['text'],
                #             "tables_html": content_data['tables'],
                #             "images_base64": content_data['images']
                #         })
                #     }
                # )

                doc = Document(
                        page_content=enhanced_content,
                        metadata={
                            "doc_id": doc_id,
                            "source": source_name,
                            "chunk_index": i,
                            "original_content": json.dumps({
                                "raw_text": content_data["text"],
                                "tables_html": content_data["tables"],
                                "images_base64": content_data["images"],
                            }),
                        },
                    )

                langchain_documents.append(doc)

            logging.info(f">> Processed {len(langchain_documents)} Chunks")
            return langchain_documents
        
        except Exception as e:
            logging.error(e)
            raise CustomException(e, sys)
    


    def export_chunks_to_json(self, chunks, file_name="export_chunks.json"):
        try:
            """Export Processed chunks to clean JSON Format"""

            logging.info('Exporting Processed chunks to clean JSON Format')
            export_data = []

            for i, doc in enumerate(chunks):
                chunk_data = {
                    "chunk_id": i + 1,
                    "enhanced_content": doc.page_content,
                    "metadata": {
                        "original_content": json.loads(doc.metadata.get("original_content", "{}"))
                    }
                }

                export_data.append(chunk_data)

            target_dir = Path.cwd() / 'artifacts' 

            file_path = target_dir / file_name

            target_dir.mkdir(parents=True, exist_ok=True)


            # Save to File
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(export_data, f, indent=2, ensure_ascii=False)

            logging.info(f" Exported {len(export_data)} chunks to {file_name}")

            return export_data
        
        except Exception as e:
            raise CustomException(e, sys)


    def create_vector_store(self, documents, persist_directory):
        """Create & Persist Chroma DB Vector Store."""
        try:
            logging.info("---------Creating ChromaDB Vector Store -----------")

            persist_path = Path(persist_directory)
            if not persist_path.is_absolute():
                persist_path = Path.cwd() / persist_path
            persist_path.mkdir(parents=True, exist_ok=True)

            # vector_store = Chroma.from_documents(
            #     documents=documents,
            #     embedding=self._get_embedding_model(),
            #     persist_directory=str(persist_path),
            #     collection_metadata={"hnsw:space": "cosine"},
            # )

            ids = [
                f"{doc.metadata['doc_id']}_{doc.metadata.get('chunk_index', idx)}"
                for idx, doc in enumerate(documents)
            ]

            vector_store = Chroma.from_documents(
                documents=documents,
                embedding=self._get_embedding_model(),
                ids=ids,
                persist_directory=str(persist_path),
                collection_metadata={"hnsw:space": "cosine"},
            )

            logging.info("-------- Finished Creating Vector Store ----------")
            logging.info(f"Vector Store Created & Saved to - {persist_path}")
            return vector_store

        except Exception as e:
            raise CustomException(e, sys)





    async def delete_document_from_store(self, persist_directory: str, doc_id: str) -> None:
        try:
            persist_path = Path(persist_directory)
            if not persist_path.is_absolute():
                persist_path = Path.cwd() / persist_path

            vector_store = Chroma(
                persist_directory=str(persist_path),
                embedding_function=self._get_embedding_model(),
            )
            # Verify at least one chunk exists before treating delete as a no-op success
            existing = vector_store._collection.get(where={"doc_id": doc_id}, limit=1)
            if not existing or not existing.get("ids"):
                raise ValueError(f"No chunks found in vector store for doc_id='{doc_id}'")

            vector_store._collection.delete(where={"doc_id": doc_id})
        except Exception as e:
            raise CustomException(e, sys)

    # async def delete_document_from_store(self, persist_directory: str, doc_id: str):
    #     try:
    #         persist_path = Path(persist_directory)
    #         if not persist_path.is_absolute():
    #             persist_path = Path.cwd() / persist_path
    
    #         vector_store = Chroma(
    #             persist_directory=str(persist_path),
    #             embedding_function=self._get_embedding_model(),
    #         )
    #         return vector_store._collection.delete(where={"doc_id": doc_id})

    #     except Exception as e:
    #         raise CustomException(e, sys)

    # def create_vector_store(self, documents, persist_directory="chroma_db"):

    #     """Create & Persist Chroma DB Vector Store"""
        
    #     try:

    #         # print("Creating Embeddings and Storing in Chroma DB...")
    #         logging.info("---------Creating ChromaDB Vector Store -----------")

    #         target_dir = Path.cwd() / 'Database' 

    #         persist_directory = target_dir / persist_directory

    #         target_dir.mkdir(parents=True, exist_ok=True)

    #         embedding_model = HuggingFaceEmbeddings(
    #             model_name="sentence-transformers/all-MiniLM-L6-v2"
    #         )

    #         vector_store = Chroma.from_documents(
    #             documents=documents,
    #             embedding=self._get_embedding_model(),
    #             persist_directory=persist_directory,
    #             collection_metadata={"hnsw:space": "cosine"}
    #         )

    #         logging.info("-------- Finished Creating Vector Store ----------")

    #         logging.info(f"Vector Store Created & Saved to - {persist_directory}")
            
    #         return vector_store

    #     except Exception as e:
    #         raise CustomException(e, sys)

    # app/src/RAG_Pipeline/components/data_transformation.py

    # def load_vector_store(
    #     self,
    #     persist_directory: str,
    #     embedding_function=None,
    # ) -> Chroma:
    #     """
    #     Reopen a persisted Chroma vector store written by ``create_vector_store``.

    #     ``persist_directory`` should match the ``file_id`` used during ingestion.
    #     """
    #     if embedding_function is None:
    #         # Must be the SAME embedding model used at ingest time.
    #         embedding_function = self._get_embedding_model()

    #     print('=========================' + persist_directory + "======================")

    #     return Chroma(
    #         persist_directory=persist_directory,
    #         embedding_function=embedding_function,
    #     )
