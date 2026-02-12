from langchain_groq import ChatGroq
from app.stayra.src.tools.book_rooms import book_rooms
from app.stayra.src.state import AgentState
from langchain_core.messages import SystemMessage, AIMessage

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
).bind_tools([book_rooms])

def booking_agent(state: AgentState):
    """Agent which books rooms based on user query and result from availability agent"""

    print("Booking...")

    try:
        if not state['formatted_data'].get('selected_rooms'):
            return {
                "messages": AIMessage(content="No rooms selected. Kindly select rooms! For eg: 1,2 to book room 1 and 2")
            }
            
        state['formatted_data']['selected_rooms'] = [state['available_room_ids'][x-1] for x in state['formatted_data']['selected_rooms']]

        prompt = SystemMessage(
            content=
            f"""
            You are Stayra, an EazyStay Hotel booking Assistant.

            Your job is to call the book_rooms tool to book rooms.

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