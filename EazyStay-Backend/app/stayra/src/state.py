from datetime import date
from typing import Annotated, List, Optional, TypedDict
from langgraph.graph.message import add_messages
from pydantic import BaseModel

class AgentState(TypedDict):
    messages:Annotated[list,add_messages]
    query:str
    format_needed:bool
    formatted_data:dict
    next_node:str
    available_room_ids:List[int]
    user: None

class ExtractedData(BaseModel):
    checkin:Optional[date] = None
    checkout:Optional[date] = None
    selected_rooms:Optional[List[int]] = None
    has_data: bool = False

def initialize_state() -> AgentState:
    state = {
        "messages":[],
        "query":"",
        "format_needed":False,
        "formatted_data":{},
        "next_node":"",
        "available_room_ids":[],
        "user_response":""
    }
    return state