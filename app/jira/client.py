from jira import JIRA
from jira.exceptions import JIRAError

def get_jira_client(domain: str, email: str, token: str):
    try:
        options = {'server': f'https://{domain}'}
        jira = JIRA(options, basic_auth=(email, token))
        return jira
    except JIRAError as e:
        raise ConnectionError(f"Failed to connect to Jira: {e.text}")

def get_ticket_data(jira: JIRA, ticket_key: str):
    try:
        issue = jira.issue(ticket_key)
        return issue.raw
    except JIRAError as e:
        if e.status_code == 404:
            raise ValueError(f"Ticket {ticket_key} not found.")
        else:
            raise ConnectionError(f"Failed to fetch ticket {ticket_key}: {e.text}")
