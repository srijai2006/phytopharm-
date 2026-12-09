import httpx
from typing import Optional, Dict, Any
import logging

logger = logging.getLogger(__name__)

class PubChemClient:
    BASE_URL = "https://pubchem.ncbi.nlm.nih.gov/rest/pug"

    @classmethod
    async def get_compound_data(cls, compound_name: str) -> Optional[Dict[str, Any]]:
        """
        Fetches basic compound data (SMILES, Molecular Weight, Formula) from PubChem.
        """
        url = f"{cls.BASE_URL}/compound/name/{compound_name}/JSON"
        
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(url)
                
                if response.status_code == 200:
                    data = response.json()
                    if "PC_Compounds" in data:
                        return cls._extract_info(data["PC_Compounds"][0])
                return None
        except Exception as e:
            logger.error(f"Error fetching from PubChem: {str(e)}")
            return None

    @classmethod
    def _extract_info(cls, pc_compound: Dict[str, Any]) -> Dict[str, Any]:
        info = {
            "cid": pc_compound.get("id", {}).get("id", {}).get("cid"),
            "smiles": None,
            "formula": None,
            "weight": None,
            "iupac": None
        }
        
        for prop in pc_compound.get("props", []):
            label = prop.get("urn", {}).get("label")
            name = prop.get("urn", {}).get("name")
            value = prop.get("value", {})
            
            if label == "SMILES" and name == "Canonical":
                info["smiles"] = value.get("sval")
            elif label == "Molecular Formula":
                info["formula"] = value.get("sval")
            elif label == "Molecular Weight":
                info["weight"] = value.get("fval")
            elif label == "IUPAC Name" and name == "Preferred":
                info["iupac"] = value.get("sval")
                
        return info
