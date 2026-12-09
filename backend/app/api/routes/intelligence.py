from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional, Any

from app.services.pubchem_client import PubChemClient
from app.services.kegg_client import KeggClient
from app.services.drugbank_client import DrugBankClient
from app.services.imppat_service import ImppatService

router = APIRouter()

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
    import asyncio

    # Prepare async calls
    async def fetch_pubchem():
        return await PubChemClient.get_compound_data(drug_name)

    async def fetch_drugbank():
        return await DrugBankClient.get_drug_info(drug_name)

    async def fetch_kegg():
        drugs = await KeggClient.find_drug(drug_name)
        if drugs:
            kegg_id = drugs[0]["kegg_id"]
            return await KeggClient.get_pathways(kegg_id)
        return []

    async def fetch_imppat():
        return await ImppatService.get_alternatives_for_drug(drug_name)

    # Execute all queries concurrently
    pubchem_data, drugbank_data, kegg_pathways, siddha_alts = await asyncio.gather(
        fetch_pubchem(),
        fetch_drugbank(),
        fetch_kegg(),
        fetch_imppat()
    )

    return DrugAnalysisResponse(
        drug_name=drug_name,
        pubchem_data=pubchem_data,
        drugbank_data=drugbank_data,
        kegg_pathways=kegg_pathways,
        siddha_alternatives=siddha_alts
    )
