import logging
from typing import List
from packages.ai.provider import LLMProvider

logger = logging.getLogger("REIntelligenceAI")

class DocumentSummarizer:
    """
    Parses RERA files, SEBI reports, and local property dossiers.
    Handles text chunking and LLM summarization.
    """
    def __init__(self):
        self.ai = LLMProvider()

    def chunk_text(self, text: str, max_chunk_size: int = 4000) -> List[str]:
        """Split text into chunks based on word limit with overlap safety."""
        words = text.split()
        chunks = []
        current_chunk = []
        current_size = 0
        
        for word in words:
            current_chunk.append(word)
            current_size += len(word) + 1
            if current_size >= max_chunk_size:
                chunks.append(" ".join(current_chunk))
                # 200 character overlap
                current_chunk = current_chunk[-30:]
                current_size = sum(len(w) + 1 for w in current_chunk)
                
        if current_chunk:
            chunks.append(" ".join(current_chunk))
        return chunks

    def summarize_article(self, title: str, content: str) -> str:
        """Generates clear, investor-focused, citation-backed digests of property news."""
        prompt = f"""
        Analyze and summarize this commercial real estate update for professional HNI investors.
        Ensure you focus strictly on hard signals (acres, corridors, investments, yields) and omit speculative broker comments.
        
        Title: {title}
        Raw Content:
        {content[:6000]}
        
        Format the summary under:
        - KEY ACTIONS: (1-2 lines on what was approved or acquired)
        - REGIONAL CORRIDOR IMPACT: (Proximity land impacts, e.g. NH-66 or KIADB)
        - INVESTMENT SIGNAL: (Yield/Absorption direction)
        """
        return self.ai.generate_text(prompt, system_prompt="You are a senior real estate research lead.")

    def summarize_sebi_filing(self, reit_ticker: str, raw_pdf_text: str) -> str:
        """Parses complex quarterly SEBI balance sheet files into plain-English fundamentally-driven reports."""
        prompt = f"""
        Summarize the quarterly SEBI fundamentals update for REIT: {reit_ticker}.
        Highlight AUM, GLA, WALB, Occupancy percentages, and distribution yields per unit.
        
        Raw Filings Excerpt:
        {raw_pdf_text[:8000]}
        """
        return self.ai.generate_text(prompt, system_prompt="You are an institutional financial analyst.")
