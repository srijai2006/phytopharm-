from typing import List, Dict, Optional

class ImppatService:
    # This is a mock database for Siddha plants since the actual IMPPAT API is unavailable.
    MOCK_DB = [
        {
            "id": "IMPPAT001",
            "plant_name": "Ocimum tenuiflorum",
            "common_name": "Tulsi / Holy Basil",
            "siddha_name": "Thulasi",
            "phytochemicals": ["Eugenol", "Ursolic acid", "Rosmarinic acid"],
            "therapeutic_uses": ["Respiratory disorders", "Fever", "Asthma", "Stress"],
            "allopathic_alternatives": ["Paracetamol", "Antihistamines"]
        },
        {
            "id": "IMPPAT002",
            "plant_name": "Curcuma longa",
            "common_name": "Turmeric",
            "siddha_name": "Manjal",
            "phytochemicals": ["Curcumin", "Demethoxycurcumin"],
            "therapeutic_uses": ["Inflammation", "Wound healing", "Arthritis"],
            "allopathic_alternatives": ["Ibuprofen", "Aspirin", "Diclofenac"]
        },
        {
            "id": "IMPPAT003",
            "plant_name": "Zingiber officinale",
            "common_name": "Ginger",
            "siddha_name": "Inji",
            "phytochemicals": ["Gingerol", "Shogaol"],
            "therapeutic_uses": ["Nausea", "Digestion", "Cold"],
            "allopathic_alternatives": ["Ondansetron", "Antacids"]
        },
        {
            "id": "IMPPAT004",
            "plant_name": "Phyllanthus amarus",
            "common_name": "Carry Me Seed",
            "siddha_name": "Keezhanelli",
            "phytochemicals": ["Phyllanthin", "Hypophyllanthin"],
            "therapeutic_uses": ["Jaundice", "Liver disorders", "Kidney stones"],
            "allopathic_alternatives": ["Hepatoprotective drugs"]
        }
    ]

    @classmethod
    async def get_alternatives_for_drug(cls, drug_name: str) -> List[Dict]:
        """
        Finds Siddha plant alternatives for a given allopathic drug.
        """
        results = []
        query = drug_name.lower()
        for plant in cls.MOCK_DB:
            # Check if the drug matches any of the allopathic alternatives known for this plant
            alternatives = [alt.lower() for alt in plant["allopathic_alternatives"]]
            if any(query in alt or alt in query for alt in alternatives):
                results.append(plant)
        return results

    @classmethod
    async def search_plants(cls, query: str) -> List[Dict]:
        results = []
        q = query.lower()
        for plant in cls.MOCK_DB:
            if (q in plant["plant_name"].lower() or 
                q in plant["siddha_name"].lower() or 
                q in plant["common_name"].lower()):
                results.append(plant)
        return results
