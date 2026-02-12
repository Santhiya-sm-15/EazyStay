from app.stayra.src.state import AgentState

def router(state: AgentState):
    """Router decides next node"""

    print("Router...")

    node =state['next_node']
    if state['format_needed']:
        return "formatter"
    if node=='booking':
        if state['available_room_ids']:
            return node
        else:
            return 'availability'
    else:
        return node

def tool_decider(state: AgentState):
    """Tool call decider"""

    message = state["messages"][-1] if state['messages'] else None
    if message:
        if message.tool_calls:
            return "continue"
        else:
            return "end"