from langchain_groq import ChatGroq
from app.stayra.src.tools.get_cancellation_policies import get_cancellation_policies
from app.stayra.src.tools.get_terms_conditions import get_terms_conditions
from app.stayra.src.state import AgentState
from langchain_core.messages import SystemMessage, AIMessage

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
).bind_tools([get_cancellation_policies,get_terms_conditions])

def policy_agent(state: AgentState) -> AgentState:
    """Agent which checks rules and policies based on user query"""

    print("Policy...")

    try:
        prompt = SystemMessage(
            content=
            f"""
            You are Stayra, an EazyStay Hotel booking Assistant.

            Your job is to call the tool if there is a need of fetching terms_and_conditions, cancellation_policies from database.
            Call get_terms_conditions or get_cancellation policies based on user query's intent.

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