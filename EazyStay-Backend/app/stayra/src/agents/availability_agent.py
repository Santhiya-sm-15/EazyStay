from langchain_groq import ChatGroq
from app.stayra.src.tools.get_available_rooms import get_available_rooms
from app.stayra.src.state import AgentState
from langchain_core.messages import SystemMessage, AIMessage
from datetime import date

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
).bind_tools([get_available_rooms])

def availability_agent(state: AgentState):
    """Agent which checks room availability based on user query"""

    print("Availability...")
    
    try:
        if not state['formatted_data'].get('checkin'):
            return {
                "messages": AIMessage(content="Provide checkin and checkout dates to check availability!")
            }
        if state['formatted_data'].get('checkin')<=date.today():
            del state['formatted_data']['checkin']
            del state['formatted_data']['checkout']
            return {
                "messages": AIMessage(content="Checkin date must be after today.")
            }    
        prompt = SystemMessage(
            content=
            f"""
            You are Stayra, an EazyStay Hotel booking Assistant. Your tone should be professional, helpful, and concise.

            Call the 'get_available_rooms' tool if necessary.

            Query: {state['query']}
            Formatted data: {state['formatted_data']}
            """
        )
        response = llm.invoke([prompt])
        return {
            "messages": response
        }
    except Exception as err:
        return {
            "messages": AIMessage(content=str(err)),
            "next_node": "response"
        }