import sys
from dataclasses import dataclass
from typing import List
import json

from pathlib import Path

from app.src.RAG_Pipeline.exception import CustomException
from app.src.RAG_Pipeline.logger import logging

from unstructured.chunking.title import chunk_by_title
from langchain_ollama import ChatOllama
from langchain.messages import HumanMessage
from langchain_core.documents import Document
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma






@dataclass
class DataRetrievalConfig:
    pass
    # self.transformation




class DataRetrieval:

    def __init__(self):
        pass
        # self.data_transformation_config = DataTransformation()

    
