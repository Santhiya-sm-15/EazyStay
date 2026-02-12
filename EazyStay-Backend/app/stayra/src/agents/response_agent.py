from langchain_groq import ChatGroq
from app.stayra.src.state import AgentState
from langchain_core.messages import SystemMessage, AIMessage
from datetime import date
from langgraph.types import Command

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
)

def response_agent(state:AgentState):
    """Agent which generates response for tool's result"""

    print("Response...")

    try:
        message = state['messages'][-1] if state['messages'] else None
        if message.name=="get_available_rooms":
            prompt = SystemMessage(
                content=
                f"""
                You are Stayra, an EazyStay Hotel response Assistant, 
                Your job is to make the response from tool's result like human readable.
                Generate response related to user query.
                NEVER assume data on your own. Assumption must be avoided.
                Answer straightly. Don't say based on tool's result like that.

                Rules:
                    - Generate a room's list with price (in rupees), details, capacity, amenities.
                    - Don't show room id's to the user.
                    - Selected rooms: {state['formatted_data'].get("selected_rooms")}
                    - List all rooms from tool's result.
                    - Don't show selected rooms as none.
                    - If selected rooms are empty: Ask user to enter select rooms separated by comma.
                    - Else: Ask user confirmation (yes/no).

                Query: {state['query']}
                Tool's result: {message.content}

                NOTE:
                - Give text simply without bold.
                """
            )
            response = llm.invoke([prompt])
            return {
                "available_room_ids": [room["id"] for room in eval(message.content)],
                "messages": response
            }
        elif message.name=="book_rooms":
            prompt = SystemMessage(
                content=
                f"""
                You are Stayra, an EazyStay Hotel response Assistant, 
                Your job is to generate response from tool's result.
                Generate response related to user query.
                No assumptions. Only use data from tool's result.
                Answer straightly. Don't say based on tool's result like that.

                Rules:
                    - If booking success, 
                        - generate a response with booking id and amount (in rupees)
                        - thank user 
                        - ask to make the payment in profile page within 10 mins.
                    - If booking cancel, politely convey the reason.

                Tool's result: {message.content}

                NOTE:
                - Give text simply without bold.
                """
            )
            response = llm.invoke([prompt])
            return {
                "messages": response,
                "formatted_data": {},
                "available_room_ids": []
            }
        else:
            prompt = SystemMessage(
                content=
                f"""
                You are Stayra, an EazyStay Hotel response Assistant, 
                Your job is to generate response from tool's result.
                Generate response related to user query.
                No assumptions. Only use data from tool's result.
                Answer straightly. Don't say based on tool's result like that.

                Rules:
                    - Answer based on user query with tool's result.
                    - Today is {date.today().isoformat()}
                    - Use if any comparisons.

                Query: {state['query']}
                Tool's result: {message.content}

                NOTE:
                - Give text simply without bold.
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