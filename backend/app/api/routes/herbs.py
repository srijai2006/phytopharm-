from fastapi import APIRouter, Query
from app.services.imppat_service import ImppatService

router = APIRouter()

@router.get("")
async def list_herbs():
    return {"items": ImppatService.MOCK_DB}

@router.get("/search")
async def search_herbs(q: str = Query(..., min_length=1, max_length=100)):
    results = await ImppatService.search_plants(q.strip())
    return {"query": q.strip(), "items": results}
