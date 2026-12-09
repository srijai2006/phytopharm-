from typing import Optional, Dict

class DrugBankClient:
    # Mocking DrugBank API since it requires a commercial/academic license
    MOCK_DB = {
        "paracetamol": {
            "drugbank_id": "DB00316",
            "name": "Acetaminophen",
            "description": "An analgesic and antipyretic drug used for mild-to-moderate pain and fever.",
            "toxicity": "Hepatotoxicity in high doses.",
            "mechanism_of_action": "Inhibits cyclooxygenase (COX-1 and COX-2)."
        },
        "ibuprofen": {
            "drugbank_id": "DB01050",
            "name": "Ibuprofen",
            "description": "A non-steroidal anti-inflammatory drug (NSAID) used to treat pain, fever, and inflammation.",
            "toxicity": "Gastrointestinal bleeding and kidney damage in chronic use.",
            "mechanism_of_action": "Non-selective inhibitor of cyclooxygenase (COX-1 and COX-2)."
        }
    }

    @classmethod
    async def get_drug_info(cls, drug_name: str) -> Optional[Dict]:
        """
        Mock retrieval of drug info from DrugBank.
        """
        return cls.MOCK_DB.get(drug_name.lower())
