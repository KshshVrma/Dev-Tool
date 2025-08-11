from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl
from typing import List
from ..jira.client import get_jira_client, get_ticket_data
import re

router = APIRouter()

class JiraCredentials(BaseModel):
    domain: str
    email: str
    token: str

class TicketRequest(BaseModel):
    credentials: JiraCredentials
    urls: List[HttpUrl]

def extract_ticket_key_from_url(url: HttpUrl) -> str:
    # Use a regular expression to find the ticket key in the URL
    match = re.search(r'/browse/([A-Z]+-\d+)', str(url))
    if match:
        return match.group(1)
    raise ValueError(f"Could not extract ticket key from URL: {url}")


@router.post("/api/process-tickets")
async def process_tickets(request: TicketRequest):
    try:
        jira = get_jira_client(request.credentials.domain, request.credentials.email, request.credentials.token)
    except ConnectionError as e:
        raise HTTPException(status_code=400, detail=str(e))

    ticket_data = []
    for url in request.urls:
        try:
            ticket_key = extract_ticket_key_from_url(url)
            data = get_ticket_data(jira, ticket_key)
            ticket_data.append(data)
        except (ValueError, ConnectionError) as e:
            raise HTTPException(status_code=400, detail=str(e))

    return ticket_data
