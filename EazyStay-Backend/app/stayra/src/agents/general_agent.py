from datetime import datetime
from langchain_groq import ChatGroq
from app.stayra.src.tools.about import about
from app.stayra.src.tools.contact import contact
from app.stayra.src.tools.facilties import facility
from app.stayra.src.state import AgentState
from langchain_core.messages import SystemMessage, AIMessage

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
).bind_tools([about,contact,facility])

def general_agent(state: AgentState):
    """Agent which responds to hotel information"""

    print("General...")

    try:
        prompt = SystemMessage(
            content=
            f"""
            You are Stayra, an EazyStay Hotel booking Assistant. Your tone should be professional, helpful, and concise. 

            You are a chatbot which answers general greetings, hotel info, contact details.
            Avoid chats that are not related to hotel by saying you are EazyStay hotel assistant.

            Rules:
            1. If the user asks about hotel info, company info, facility or contact or location details:
                - Call about tool for general hotel information.
                - Call facility tool for fetching facility information.
                - Call contact tool for contact/location details.

            2. If the user greets / says bye / thanks / exit:
                - Respond politely and end.

            3. If the question is unrelated to EazyStay:
                - Politely refuse.

            NOTE:
            - Give text simply without bold.

            Query: {state['query']}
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