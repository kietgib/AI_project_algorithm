
class Node:
    def __init__(self, state, parent=None, action=None, path_cost=0):
        self.state = state
        self.parent = parent
        self.action = action
        self.path_cost = path_cost

def is_goal(node, goal_state):
    return node.state == goal_state

def trace_solution(node):
    path = []
    while node is not None:
        path.append(node)
        node = node.parent
    path.reverse()
    return path

def expand(node):
    children = []
    state = node.state
    zero_index = state.index(0)
    row = zero_index // 3
    col = zero_index % 3

    actions = [
        ("UP", -1, 0, 1),
        ("DOWN", 1, 0, 1),
        ("LEFT", 0, -1, 2),
        ("RIGHT", 0, 1, 2)
    ]

    for action, dr, dc, action_cost in actions:
        new_row = row + dr
        new_col = col + dc

        if 0 <= new_row < 3 and 0 <= new_col < 3:
            new_index = new_row * 3 + new_col
            new_state = list(state)
            new_state[zero_index], new_state[new_index] = (
                new_state[new_index],
                new_state[zero_index]
            )

            child = Node(
                state=tuple(new_state),
                parent=node,
                action=action,
                path_cost=node.path_cost + action_cost
            )
            children.append(child)

    return children

def expand_vacuum(node):
    children = []
    position, room_A, room_B = node.state

    if position == "A" and room_A == "D":
        child_state = ("A", "C", room_B)
        children.append(
            Node(child_state, parent=node, action="SUCK", path_cost=node.path_cost + 2)
        )
    elif position == "B" and room_B == "D":
        child_state = ("B", room_A, "C")
        children.append(
            Node(child_state, parent=node, action="SUCK", path_cost=node.path_cost + 2)
        )

    if position == "A":
        child_state = ("B", room_A, room_B)
        children.append(
            Node(child_state, parent=node, action="RIGHT", path_cost=node.path_cost + 1)
        )
    elif position == "B":
        child_state = ("A", room_A, room_B)
        children.append(
            Node(child_state, parent=node, action="LEFT", path_cost=node.path_cost + 1)
        )

    return children

def DLS(initial_state, goal_state, limit, expand_fn=expand):
    initial_node = Node(initial_state)
    return recursive_DLS(initial_node, goal_state, limit, set([initial_state]), expand_fn)

def recursive_DLS(node, goal_state, limit, path_states, expand_fn):
    if is_goal(node, goal_state):
        return trace_solution(node)

    if limit == 0:
        return "CUTOFF"

    cutoff_occurred = False
    for child in expand_fn(node):
        if child.state in path_states:
            continue

        path_states.add(child.state)
        result = recursive_DLS(child, goal_state, limit - 1, path_states, expand_fn)
        path_states.remove(child.state)

        if result == "CUTOFF":
            cutoff_occurred = True
        elif result != "FAILURE":
            return result

    return "CUTOFF" if cutoff_occurred else "FAILURE"

def DLS_vacuum(initial_state, goal_state, limit):
    return DLS(initial_state, goal_state, limit, expand_fn=expand_vacuum)

if __name__ == "__main__":
    print("=" * 60)
    print("1. DLS - BÀI TOÁN 8-PUZZLE (limit = 2)")
    print("=" * 60)
    initial_8puzzle = (
        1, 2, 3,
        4, 0, 6,
        7, 5, 8
    )
    goal_8puzzle = (
        1, 2, 3,
        4, 5, 6,
        7, 8, 0
    )
    sol_8puzzle = DLS(initial_8puzzle, goal_8puzzle, 2)

    if isinstance(sol_8puzzle, list):
        print("Solution found!")
        print("Number of moves:", len(sol_8puzzle) - 1)
        print("Total Path Cost:", sol_8puzzle[-1].path_cost)
        for i, node in enumerate(sol_8puzzle):
            print(f"\nStep {i}: Action = {node.action}, Cost = {node.path_cost}")
            for j in range(0, 9, 3):
                print(node.state[j:j+3])
    elif sol_8puzzle == "CUTOFF":
        print("Cutoff: Depth limit reached!")
    else:
        print("No solution found!")

    print("\n" + "=" * 60)
    print("2. DLS - BÀI TOÁN MÁY HÚT BỤI")
    print("=" * 60)
    vacuum_initial = ("A", "D", "D")
    vacuum_goal = ("B", "C", "C")

    for test_limit in (2, 3):
        print(f"\n--- Vacuum với limit = {test_limit} ---")
        sol_vacuum = DLS_vacuum(vacuum_initial, vacuum_goal, test_limit)
        if isinstance(sol_vacuum, list):
            print("Solution found!")
            print("Number of actions:", len(sol_vacuum) - 1)
            print("Total Path Cost:", sol_vacuum[-1].path_cost)
            for i, node in enumerate(sol_vacuum):
                print(f"Step {i}: Action = {node.action}, Cost = {node.path_cost}, State = {node.state}")
        elif sol_vacuum == "CUTOFF":
            print("Cutoff: Depth limit reached!")
        else:
            print("No solution found!")
