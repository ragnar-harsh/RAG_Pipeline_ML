import os 
import sys

from app.src.RAG_Pipeline.exception import CustomException
from app.src.RAG_Pipeline.logger import logging
from app.src.RAG_Pipeline.utils import export_list_to_artifact
from app.src.RAG_Pipeline.components.data_ingestion import DataIngestion





if __name__ == "__main__":
    logging.info("---------------- Application Started -------------------")
    try:
        # pass


        file_path = "./Notebook/NIPS-2017-attention-is-all-you-need-Paper.pdf"
        project_name = "RAG_Pipeline_Project"
        file_id = "Ingestion_IG0023"

        data_ingestion = DataIngestion()

        elements = data_ingestion.partition_document(file_path)
        
        f_path = export_list_to_aWrtifact(project_name, file_id, elements)
        
        uni_type, t_count = data_ingestion.get_elements_metadata(elements)

        images, table = data_ingestion.gather_media_data(elements)








        logging.info("---------------- Application Ended -------------------")


    except Exception as e:
        raise CustomException(e, sys)


