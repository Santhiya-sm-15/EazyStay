from langchain_groq import ChatGroq
from app.stayra.src.state import AgentState
from langchain_core.messages import SystemMessage, AIMessage

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
)

def supervisor_agent(state: AgentState):
    """Agent which handles routing, answering based on user query"""

    print("Supervisor...")

    try:
        prompt = SystemMessage(
            content=
            f"""
            You are Stayra, an EazyStay Hotel supervisor Assistant.
            You task is to classify the user's query into EXACTLY ONE of these words:
                - availability, booking, policy, general    

            If simple messages are given as query, refer previous  to categorize into 4 words.
            For example: 'yes','no',simple dates. 

            Categories:
            - 'availability': Only when the user asks about room availability, room search, free rooms, check-in/check-out dates, pricing, or number of rooms.
            - 'booking': Proceeding with a booking, booking confirmation, room selection and booking, or booking-related actions.
            - 'policy': Cancellations, refund rules, hotel rules, checkin&checkout timings, terms & conditions.
            - 'general': Greetings, thanks, exits, and hotel information such as facilities, location, contact details, AND any query that does not clearly belong to availability, booking, or policy..

            Rules:
            - Output only the lowercase word. 
            - Do not include punctuation, greetings, or explanations.
            - Do not call any tools.
            - Must return words from the above 4 categories.
            - Keep fallback category as 'general'.
            - Strictly avoid other responses.

            Query: {state['query']}
            Messages: {state['messages'][-5:]}
            """
        )
        response = llm.invoke([prompt])
        state['next_node'] = response.content
        if state['next_node'] in ["availability","booking"]:
            state['format_needed'] = True
        return state
    except Exception as err:
        return {
            "messages": AIMessage(content=str(err)),
            "next_node": "response"
        }