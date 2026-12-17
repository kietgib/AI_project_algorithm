import random
import math

def simulated_annealing(initial, goal, successors, heuristic,
                        temperature=10, alpha=0.995, max_steps=10000):
    current = initial
    path = [current]

    for step in range(max_steps):
        if goal(current):
            return path

        t = temperature * (alpha ** step)
        if t <= 1e-8:
            break

        neighbors = successors(current)
        if not neighbors:
            break

        next_state, _ = random.choice(neighbors)
        delta_e = heuristic(next_state) - heuristic(current)

        if delta_e <= 0:
            current = next_state
            path.append(current)
        else:
            probability = math.exp(-delta_e / t)
            if random.random() < probability:
                current = next_state
                path.append(current)

    return path

initial_8 = (1, 2, 3, 4, 0, 6, 7, 5, 8)
goal_8 = (1, 2, 3, 4, 5, 6, 7, 8, 0)

def heuristic_8(state):
    distance = 0
    for i, value in enumerate(state):
        if value != 0:
            j = goal_8.index(value)
            distance += abs(i // 3 - j // 3) + abs(i % 3 - j % 3)
    return distance

def successors_8(state):
    result = []
    zero = state.index(0)
    row, col = divmod(zero, 3)
    moves = [(-1, 0, "UP"), (1, 0, "DOWN"), (0, -1, "LEFT"), (0, 1, "RIGHT")]

    for dr, dc, action in moves:
        nr, nc = row + dr, col + dc
        if 0 <= nr < 3 and 0 <= nc < 3:
            index = nr * 3 + nc
            new_state = list(state)
            new_state[zero], new_state[index] = new_state[index], new_state[zero]
            result.append((tuple(new_state), action))
    return result

def goal_8_test(state):
    return state == goal_8

def show_8(path):
    print(f"Total accepted steps: {len(path) - 1}")
    for step, state in enumerate(path):
        print(f"Step {step} | h(n) = {heuristic_8(state)}")
        for i in range(0, 9, 3):
            print(state[i:i+3])
        print()
    print("Goal found:", goal_8_test(path[-1]))

initial_v = ("A", "D", "D")

def heuristic_v(state):
    return int(state[1] == "D") + int(state[2] == "D")

def successors_v(state):
    position, room_a, room_b = state
    result = []

    if position == "A":
        if room_a == "D":
            result.append((("A", "C", room_b), "SUCK"))
        result.append((("B", room_a, room_b), "RIGHT"))
    else:
        if room_b == "D":
            result.append((("B", room_a, "C"), "SUCK"))
        result.append((("A", room_a, room_b), "LEFT"))

    return result

def goal_v(state):
    return state[1] == "C" and state[2] == "C"

def show_v(path):
    for step, state in enumerate(path):
        print(f"Step {step}: {state} | h(n) = {heuristic_v(state)}")
    print("Goal found:", goal_v(path[-1]))

if __name__ == "__main__":
    print("=" * 60)
    print("1. SIMULATED ANNEALING - BÀI TOÁN 8-PUZZLE")
    print("=" * 60)
    sa_8 = simulated_annealing(
        initial_8, goal_8_test, successors_8, heuristic_8,
        temperature=10, alpha=0.995, max_steps=10000
    )
    show_8(sa_8)

    print("\n" + "=" * 60)
    print("2. SIMULATED ANNEALING - BÀI TOÁN MÁY HÚT BỤI")
    print("=" * 60)
    sa_v = simulated_annealing(
        initial_v, goal_v, successors_v, heuristic_v,
        temperature=10, alpha=0.995, max_steps=10000
    )
    show_v(sa_v)
