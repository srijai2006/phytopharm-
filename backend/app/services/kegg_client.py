import httpx
from typing import Optional, List, Dict
import logging

logger = logging.getLogger(__name__)

class KeggClient:
    BASE_URL = "http://rest.kegg.jp"

    @classmethod
    async def find_drug(cls, query: str) -> Optional[List[Dict[str, str]]]:
        """
        Searches KEGG DRUG database for a given drug name.
        Returns a list of dicts with 'id' and 'name'.
        """
        url = f"{cls.BASE_URL}/find/drug/{query}"
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(url)
                if response.status_code == 200 and response.text.strip():
                    results = []
                    lines = response.text.strip().split("\n")
                    for line in lines:
                        if "\t" in line:
                            kegg_id, name_desc = line.split("\t", 1)
                            results.append({
                                "kegg_id": kegg_id,
                                "name": name_desc.split(";")[0].strip()
                            })
                    return results
                return None
        except Exception as e:
            logger.error(f"Error fetching from KEGG: {str(e)}")
            return None

    @classmethod
    async def get_pathways(cls, kegg_id: str) -> Optional[List[str]]:
        """
        Gets related pathways for a specific KEGG DRUG ID.
        """
        url = f"{cls.BASE_URL}/link/pathway/{kegg_id}"
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(url)
                if response.status_code == 200 and response.text.strip():
                    pathways = []
                    lines = response.text.strip().split("\n")
                    for line in lines:
                        if "\t" in line:
                            _, pathway_id = line.split("\t", 1)
                            pathways.append(pathway_id.replace("path:", ""))
                    return pathways
                return []
        except Exception as e:
            logger.error(f"Error fetching KEGG pathways: {str(e)}")
            return []
