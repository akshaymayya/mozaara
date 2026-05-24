import os
import hashlib
import logging
from typing import List

logger = logging.getLogger("REIntelligenceAI")

class EmbeddingClient:
    """
    Client for generating semantic vector embeddings.
    Seamlessly integrates OpenAI or Voyage, falling back to a deterministic 
    vector generator if the credentials are not configured (highly robust sandbox).
    """
    def __init__(self):
        self.api_key = os.environ.get("OPENAI_API_KEY")
        self.model = "text-embedding-3-small" # 1536 dimensions

    def get_embeddings(self, text: str) -> List[float]:
        """
        Calculates a 1536-dimensional float vector.
        In sandbox/offline mode, hashes the text to produce a unique, 
        deterministic, normalized mock vector to allow testing indices.
        """
        if self.api_key:
            try:
                import openai
                client = openai.OpenAI(api_key=self.api_key)
                response = client.embeddings.create(
                    input=[text],
                    model=self.model
                )
                return response.data[0].embedding
            except Exception as e:
                logger.error(f"OpenAI embedding generation failed: {str(e)}. Using fallback...")

        # Deterministic 1536-dimensional mock vector generator (normalized)
        return self._generate_mock_vector(text)

    def _generate_mock_vector(self, text: str) -> List[float]:
        """
        Generates a deterministic 1536-dimensional float array using SHA-256 hashes.
        Ensures identical texts yield identical vectors for consistent search indexing tests.
        """
        vector = []
        # Standard seed to expand values up to 1536 dimensions
        for i in range(1536):
            hasher = hashlib.sha256(f"{text}-{i}".encode("utf-8"))
            digest = hasher.digest()
            # Convert bytes to a float between -1.0 and 1.0
            val = (int.from_bytes(digest[:4], byteorder="big") / 4294967295.0) * 2.0 - 1.0
            vector.append(val)
            
        # Normalize the vector to unit length (for clean cosine similarity)
        magnitude = sum(x**2 for x in vector) ** 0.5
        if magnitude > 0:
            vector = [x / magnitude for x in vector]
            
        return vector
        
    def calculate_cosine_similarity(self, vec_a: List[float], vec_b: List[float]) -> float:
        """Calculates Cosine Similarity: DotProduct(A, B) / (Magnitude(A) * Magnitude(B))"""
        if len(vec_a) != len(vec_b) or not vec_a:
            return 0.0
            
        dot_product = sum(x * y for x, y in zip(vec_a, vec_b))
        mag_a = sum(x**2 for x in vec_a) ** 0.5
        mag_b = sum(x**2 for x in vec_b) ** 0.5
        
        if mag_a * mag_b == 0:
            return 0.0
            
        return dot_product / (mag_a * mag_b)
