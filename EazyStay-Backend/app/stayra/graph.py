from fastapi import APIRouter
from langgraph.graph import StateGraph, START, END
from app.stayra.src.agents.response_agent import response_agent
from app.stayra.src.agents.policy_agent import policy_agent
from app.stayra.src.agents.booking_agent import booking_agent
from app.stayra.src.agents.availability_agent import availability_agent
from app.stayra.src.agents.general_agent import general_agent
from app.stayra.src.agents.supervisor_agent import supervisor_agent
from app.stayra.src.agents.formatter_agent import formatter
from app.stayra.src.routers import router, tool_decider
from app.stayra.src.tools.about import about
from app.stayra.src.tools.book_rooms import book_rooms
from app.stayra.src.tools.contact import contact
from app.stayra.src.tools.facilties import facility
from app.stayra.src.tools.get_available_rooms import get_available_rooms
from app.stayra.src.tools.get_cancellation_policies import get_cancellation_policies
from app.stayra.src.tools.get_terms_conditions import get_terms_conditions
from app.stayra.src.state import AgentState, initialize_state
from langgraph.prebuilt import ToolNode

tools = [get_available_rooms,book_rooms,about,contact,facility,get_terms_conditions,get_cancellation_policies]

chat_router = APIRouter(prefix="/chat",tags=["Stayra"])

graph = StateGraph(AgentState)

graph.add_node("supervisor",supervisor_agent)
graph.add_node("general",general_agent)
graph.add_node("formatter",formatter)
graph.add_node("availability",availability_agent)
graph.add_node("booking",booking_agent)
graph.add_node("policy",policy_agent)
graph.add_node("response",response_agent)

tool_node = ToolNode(tools=tools)
graph.add_node("tool",tool_node)

graph.add_edge(START,"supervisor")
graph.add_conditional_edges(
    "supervisor",
    router,
    {
        "formatter":"formatter",
        "availability":"availability",
        "booking":"booking",
        "general":"general",
        "policy":"policy"
    }
)
graph.add_conditional_edges(
    "formatter",
    router,
    {
        "availability":"availability",
        "booking":"booking",
        "response":"response"
    }
)
graph.add_conditional_edges(
    "general",
    tool_decider,
    {
        "continue":"tool",
        "end":"response"
    }
)
graph.add_conditional_edges(
    "availability",
    tool_decider,
    {
        "continue":"tool",
        "end":"response"
    }
)
graph.add_conditional_edges(
    "booking",
    tool_decider,
    {
        "continue":"tool",
        "end":"response"
    }
)
graph.add_conditional_edges(
    "policy",
    tool_decider,
    {
        "continue":"tool",
        "end":"response"
    }
)
graph.add_edge("tool","response")
graph.add_edge("response",END)

app = graph.compile()

state = initialize_state()

@chat_router.get("",description="Chat with Stayra")
def ask_query(message: str):
    global state
    try:
        state['query'] = message
        response = app.invoke(state)
        state = response
        return state['messages'][-1].content
            
    except Exception as error:
        print(error)

@chat_router.get("/clear",description="Clear state")
def clear_memory():
    initialize_state()