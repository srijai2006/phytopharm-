import re
import asyncio
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import List, Dict, Optional, Any

from app.services.pubchem_client import PubChemClient
from app.services.kegg_client import KeggClient
from app.services.drugbank_client import DrugBankClient
from app.services.imppat_service import ImppatService

router = APIRouter()

DRUG_NAME_RE = re.compile(r"^[A-Za-z0-9\s\-]{2,80}$")

class DrugAnalysisResponse(BaseModel):
    drug_name: str
    pubchem_data: Optional[Dict[str, Any]]
    drugbank_data: Optional[Dict[str, Any]]
    kegg_pathways: List[str]
    siddha_alternatives: List[Dict[str, Any]]

@router.get("/analyze-drug/{drug_name}", response_model=DrugAnalysisResponse)
async def analyze_drug(drug_name: str):
    """
    Unified endpoint that concurrently fetches data from PubChem, DrugBank,
    KEGG, and IMPPAT to provide a comprehensive drug profile and Siddha alternatives.
    """
    clean_name = drug_name.strip()
    if not DRUG_NAME_RE.match(clean_name):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid drug name format. Use 2-80 alphanumeric characters, spaces, or hyphens.",
        )

    async def fetch_pubchem():
        return await PubChemClient.get_compound_data(clean_name)

    async def fetch_drugbank():
        return await DrugBankClient.get_drug_info(clean_name)

    async def fetch_kegg():
        drugs = await KeggClient.find_drug(clean_name)
        if drugs:
            kegg_id = drugs[0]["kegg_id"]
            return await KeggClient.get_pathways(kegg_id) or []
        return []

    async def fetch_imppat():
        return await ImppatService.get_alternatives_for_drug(clean_name)

    pubchem_data, drugbank_data, kegg_pathways, siddha_alts = await asyncio.gather(
        fetch_pubchem(),
        fetch_drugbank(),
        fetch_kegg(),
        fetch_imppat(),
    )

    return DrugAnalysisResponse(
        drug_name=clean_name,
        pubchem_data=pubchem_data,
        drugbank_data=drugbank_data,
        kegg_pathways=kegg_pathways,
        siddha_alternatives=siddha_alts,
    )
