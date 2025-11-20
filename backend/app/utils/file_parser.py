"""
Simple file parsing utilities for extracting text from resumes.
"""
import io
from typing import Optional


def extract_text_from_pdf(pdf_content: bytes) -> str:
    """Extract text from PDF file content."""
    try:
        import PyPDF2
        pdf_file = io.BytesIO(pdf_content)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text.strip()
    except ImportError:
        raise ImportError("PyPDF2 is not installed. Run: pip install PyPDF2")
    except Exception as e:
        raise Exception(f"Error parsing PDF: {str(e)}")


def extract_text_from_docx(docx_content: bytes) -> str:
    """Extract text from DOCX file content."""
    try:
        from docx import Document
        docx_file = io.BytesIO(docx_content)
        doc = Document(docx_file)
        text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
        return text.strip()
    except ImportError:
        raise ImportError("python-docx is not installed. Run: pip install python-docx")
    except Exception as e:
        raise Exception(f"Error parsing DOCX: {str(e)}")


def extract_text_from_file(filename: str, content: bytes) -> str:
    """
    Extract text from file based on extension.
    
    Args:
        filename: Name of the file
        content: File content as bytes
    
    Returns:
        Extracted text content
    """
    filename_lower = filename.lower()
    
    if filename_lower.endswith('.pdf'):
        return extract_text_from_pdf(content)
    elif filename_lower.endswith(('.doc', '.docx')):
        return extract_text_from_docx(content)
    elif filename_lower.endswith('.txt'):
        # Already text, just decode
        try:
            return content.decode('utf-8')
        except UnicodeDecodeError:
            return content.decode('latin-1')
    else:
        # Try to decode as text
        try:
            return content.decode('utf-8')
        except UnicodeDecodeError:
            raise ValueError(f"Unsupported file type: {filename}")


