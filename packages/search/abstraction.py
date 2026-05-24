from abc import ABC, abstractmethod
from typing import List, Dict, Any

class BaseSearchClient(ABC):
    @abstractmethod
    def index_property(self, property_id: str, data: Dict[str, Any]) -> bool:
        """Indexes/registers a property in the search system."""
        pass

    @abstractmethod
    def search_properties(self, query_string: str, filters: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Performs full-text queries with typo-tolerance and faceted filtering."""
        pass

    @abstractmethod
    def semantic_search(self, embedding_vector: List[float], filters: Dict[str, Any], limit: int = 5) -> List[Dict[str, Any]]:
        """Performs semantic queries over document chunks using pgvector/similarity indices."""
        pass
