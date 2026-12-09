# CSE 2004 — Data Structures and Basic Algorithms
## Sample Questions — Model Answers (Q2–Q41)

**Assumptions used (stated wherever needed):**

- Array indices are 1-based unless a question says otherwise.
- For address-calculation problems, `int` is taken as **4 bytes** (2-byte answers are also noted).
- Quick Sort uses the **first element as pivot** (two-pointer partition).
- Hashing uses the hash function given in the question.

---

## Q2

**(a) Big-Oh notation.** Big-Oh gives an **asymptotic upper bound** on the growth of a function — it describes the worst-case growth rate.
`f(n) = O(g(n))` if there exist positive constants `c` and `n0` such that
`0 ≤ f(n) ≤ c·g(n)` for all `n ≥ n0`.

**(b) Prove `f(n) = 7n³ + 2n² + 5` is `O(n³)`.**
For `n ≥ 1`: `2n² ≤ 2n³` and `5 ≤ 5n³`.
So `f(n) ≤ 7n³ + 2n³ + 5n³ = 14n³`.
Take `c = 14`, `n0 = 1`; hence `f(n) = O(n³)`. (Also `f(n) = Θ(n³)`.)

**(c) Data structure.** A **logical and physical arrangement of data** in memory together with the **operations** allowed on it, designed for efficient storage, access and modification. Examples: array (contiguous, index access), linked list (nodes + pointers).

**(d) Basic properties of an algorithm.**

- **Finiteness** — terminates after a finite number of steps.
- **Definiteness** — every step is clear and unambiguous.
- **Input** — zero or more inputs.
- **Output** — at least one output.
- **Effectiveness** — each step is basic and feasible.

---

## Q3

**(a) Time to access an element of a 2D array — `O(1)`.**
The address is computed directly:
Row-major: `base + ((i−1)·C + (j−1))·w`; Column-major: `base + ((j−1)·R + (i−1))·w`.

**(b) Triplet representation of a sparse matrix.** Store only the **non-zero** elements as triples `(row, column, value)`, usually with a header `(rows, columns, nnz)`.
**Precondition:** the matrix must be **sparse** — the number of non-zero elements `nnz` is much smaller than `m×n` (commonly `nnz ≤ (m×n)/3`).

**(c) Matrix (read as 4 rows × 3 columns):**

```
0  0  0
0  0  0
1  0  0
0  0  10
```

Triplet form:

```
Rows Cols Nnz
4    3    2
3    1    1
4    3    10
```

(If your copy is read as 3 rows × 4 columns, the non-zeros are at `(2,3)=1` and `(3,4)=10`; the method is unchanged.)

**(d) Access time in triplet form — `O(nnz)`** (linear scan of the triplet list). If triplets are sorted by row/column, binary search gives `O(log nnz)`.

---

## Q4

**(a) List using an array — time complexities:**

| Operation | Time | Reason |
|---|---|---|
| Insert at beginning | O(n) | shift all elements right |
| Delete from beginning | O(n) | shift all elements left |
| Append | O(1) | place at `a[count]` |
| Delete from end | O(1) | decrement `count` |
| Insert at position | O(n) | shift elements |
| Delete from position | O(n) | shift elements |

**(b) Demerits of array implementation of a list.**

- **Fixed size** — overflow/underflow; resizing is costly.
- Requires **contiguous memory**.
- Insert/delete at arbitrary positions need **O(n) shifting**.
- Wasted space if capacity is not fully used.

**(c) Time complexity of the nested loop.**
Outer loop runs `n` times; inner loop runs `i` times.
Total = `1 + 2 + … + n = n(n+1)/2 = O(n²)`.

---

## Q5

**(a) Address of `M[2][2]`, column-major.**
`R = 4`, `C = 3`, `base = 5000`, `w = 4`.
`addr = base + ((j−1)·R + (i−1))·w = 5000 + ((2−1)·4 + (2−1))·4 = 5000 + 5·4 = 5020`.
(If `w = 2`, address = 5010.)

**(b) Triple nested loop.**
Middle loop runs `i` times and inner loop runs `i` times for each `i`:
`Σ i² = n(n+1)(2n+1)/6 = O(n³)`.

**(c) `while(n != 1) n = n/2;`**
`n` is halved each iteration, so the loop runs `⌊log₂ n⌋` times → **O(log n)**.

---

## Q6

**(a) Prove `T(n) = 10n³ + 100n²` is `O(n³)`.**
For `n ≥ 1`, `100n² ≤ 100n³`.
`T(n) ≤ 10n³ + 100n³ = 110n³`.
Take `c = 110`, `n0 = 1` → **O(n³)**.

**(b) Doubly linked list with head and tail.**

```c
// (i) Insert node with value x at position pos (1-based)
void insertAt(int x, int pos) {
    Node *n = malloc(sizeof(Node));
    n->data = x;
    if (pos == 1) {                  // insert at front
        n->prev = NULL; n->next = head;
        if (head) head->prev = n; else tail = n;
        head = n; return;
    }
    Node *t = head;
    for (int i = 1; i < pos-1 && t; i++) t = t->next;
    if (!t) return;                  // invalid position
    n->prev = t; n->next = t->next;
    if (t->next) t->next->prev = n; else tail = n;
    t->next = n;
}

// (ii) Delete last element
void deleteLast() {
    if (!head) return;
    if (head == tail) { free(head); head = tail = NULL; return; }
    Node *t = tail;
    tail = tail->prev;
    tail->next = NULL;
    free(t);
}
```

---

## Q7

**(a) Address of `M[6][3]`, 10 rows × 5 columns, base 1000, `w = 4`.**
Row-major: `1000 + ((6−1)·5 + (3−1))·4 = 1000 + 27·4 = 1108`.
Column-major: `1000 + ((3−1)·10 + (6−1))·4 = 1000 + 25·4 = 1100`.
(With `w = 2`: 1054 and 1050.)

**(b) Circular linked list with tail pointer.** `head = tail->next`.

```c
// (i) Delete first element
void deleteFirst() {
    if (!tail) return;
    Node *t = tail->next;            // first node
    if (t == tail) tail = NULL;      // only one node
    else tail->next = t->next;
    free(t);
}

// (ii) Insert at first position
void insertFirst(int x) {
    Node *n = malloc(sizeof(Node));
    n->data = x;
    if (!tail) { tail = n; n->next = n; }
    else { n->next = tail->next; tail->next = n; }
}
```

---

## Q8

**(a) Prove `T(n) = 10n³ + 20n² + 5` is `O(n³)`.**
For `n ≥ 1`: `T(n) ≤ 10n³ + 20n³ + 5n³ = 35n³`.
Take `c = 35`, `n0 = 1` → **O(n³)**.

**(b) Pseudocode.**
```c
// (i) Reverse a singly linked list
prev = NULL; cur = head;
while (cur) {
    next = cur->next;
    cur->next = prev;
    prev = cur;
    cur = next;
}
head = prev;

// (ii) Delete node at position pos (1-based)
if (!head) return;
if (pos == 1) { t = head; head = head->next; free(t); return; }
t = head;
for (i = 1; i < pos-1 && t; i++) t = t->next;
if (!t || !t->next) return;
d = t->next; t->next = d->next; free(d);

// (iii) Delete last node
if (!head) return;
if (!head->next) { free(head); head = NULL; return; }
t = head;
while (t->next->next) t = t->next;
free(t->next); t->next = NULL;
```

---

## Q9

**(a) Prove `T(n) = 20n³ + n² + 9` is `O(n³)`.**
For `n ≥ 1`: `T(n) ≤ 20n³ + n³ + 9n³ = 30n³`.
Take `c = 30`, `n0 = 1` → **O(n³)**.

**(b) Doubly linked list with head and tail.**

```c
// (i) Print in reverse order
for (Node *t = tail; t; t = t->prev)
    printf("%d ", t->data);

// (ii) Append an element
Node *n = malloc(sizeof(Node));
n->data = x; n->next = NULL; n->prev = tail;
if (tail) tail->next = n; else head = n;
tail = n;

// (iii) Delete last element
if (!head) return;
if (head == tail) { free(head); head = tail = NULL; return; }
Node *t = tail; tail = tail->prev;
tail->next = NULL; free(t);
```

---

## Q10

**(a) Insert into a sorted array — `O(n)`.**
Binary search finds the position in `O(log n)`, but **shifting** the elements to create space costs `O(n)`; total `O(n)`.

**(b) C code to add two polynomials.** `A[i]` = coefficient of `x^i`; `n` = max degree + 1.

```c
void addPoly(int A[], int B[], int C[], int n) {
    for (int i = 0; i < n; i++)
        C[i] = A[i] + B[i];
}
```

**(c) Time complexity — `O(n)`** for dense arrays. With sparse linked-list representation, merge the terms in `O(m + n)`, where `m`, `n` are the numbers of non-zero terms.

---

## Q11

**(a) Insert a new node at an intermediate position of a singly linked list.**
```c
void insertAt(int x, int pos) {
    Node *n = malloc(sizeof(Node)); n->data = x;
    if (pos == 1) { n->next = head; head = n; return; }
    Node *t = head;
    for (int i = 1; i < pos-1 && t; i++) t = t->next;
    if (!t) return;
    n->next = t->next; t->next = n;
}
```

**(b) Display function for a circular queue.**
```c
void display() {
    if (front == -1) { printf("Empty"); return; }
    int i = front;
    while (1) {
        printf("%d ", Q[i]);
        if (i == rear) break;
        i = (i + 1) % MAX;
    }
}
```

**(c) Reverse a singly linked list.** Same as Q8(b)(i): three pointers `prev`, `cur`, `next`; re-point every `next` backwards, then `head = prev`.

---

## Q12

**(a) Stack operations using an array.**
```c
int st[MAX], top = -1;
void push(int x) {
    if (top == MAX-1) printf("Overflow");
    else st[++top] = x;
}
int pop() {
    if (top == -1) { printf("Underflow"); return -1; }
    return st[top--];
}
int peek() {
    if (top == -1) return -1;
    return st[top];
}
```

**(b) Checking validity of parentheses.**
Scan the expression left to right:

- Opening bracket `(`, `[`, `{` → **push**.
- Closing bracket → **pop**; if the stack is empty or the popped bracket does not match → **invalid**.
- At the end, the stack must be **empty** → valid.

**(c) Reversing a list using a stack.**
Push the data of every node onto the stack; traverse the list again and replace each node's data with `pop()`. (Or pop nodes and build a new list.)

---

## Q13

**(a) Queue using a linked list.**
```c
Node *front = NULL, *rear = NULL;
void enqueue(int x) {
    Node *n = malloc(sizeof(Node));
    n->data = x; n->next = NULL;
    if (!rear) front = rear = n;
    else { rear->next = n; rear = n; }
}
int dequeue() {
    if (!front) return -1;             // underflow
    Node *t = front; int x = t->data;
    front = front->next;
    if (!front) rear = NULL;
    free(t); return x;
}
```
Both operations are **O(1)**.

**(b) Simple queue vs circular queue vs deque.**

| Feature | Simple queue | Circular queue | Deque |
|---|---|---|---|
| Insert/delete ends | rear / front only | rear / front, rear wraps around | both front and rear |
| Full condition | `rear == MAX-1` | `(rear+1)%MAX == front` | depends on implementation |
| Main advantage | simple | reuses free slots, no false overflow | most flexible |
| Example | ticket counter, printer queue | round-robin CPU scheduling, keyboard buffer | browser back/forward, undo-redo |

---

## Q14

**(a) Circular queue using an array.**
```c
#define N 10
int Q[N], front = -1, rear = -1;
void enqueue(int x) {
    if ((rear + 1) % N == front) { printf("Full"); return; }
    if (front == -1) front = 0;
    rear = (rear + 1) % N;
    Q[rear] = x;
}
int dequeue() {
    if (front == -1) return -1;
    int x = Q[front];
    if (front == rear) front = rear = -1;
    else front = (front + 1) % N;
    return x;
}
```

**(b) Benefits over a simple queue.**

- Reuses the empty slots at the front → **no false overflow**.
- Better **memory utilisation**; both enqueue and dequeue stay **O(1)**.
- Suitable for continuous/streaming data (buffers, scheduling).

**(c) Input-restricted deque** (insertion only at rear; deletion at both ends).
```
insertRear(x):
    if full: error
    if empty: front = rear = 0
    else rear = (rear + 1) % N
    A[rear] = x

deleteFront():
    if empty: error
    x = A[front]
    if front == rear: front = rear = -1
    else front = (front + 1) % N
    return x

deleteRear():
    if empty: error
    x = A[rear]
    if front == rear: front = rear = -1
    else rear = (rear - 1 + N) % N
    return x
```

---

## Q15

**(a) Infix → postfix: `K + L - M*N + (O^P)*W/U/V*T + Q`.**

| Token | Stack (top right) | Output |
|---|---|---|
| K | | K |
| + | + | K |
| L | + | K L |
| − | − | K L + |
| M | − | K L + M |
| * | − * | K L + M |
| N | − * | K L + M N |
| + | + | K L + M N * − |
| ( | + ( | K L + M N * − |
| O | + ( | K L + M N * − O |
| ^ | + ( ^ | K L + M N * − O |
| P | + ( ^ | K L + M N * − O P |
| ) | + | K L + M N * − O P ^ |
| * | + * | K L + M N * − O P ^ |
| W | + * | K L + M N * − O P ^ W |
| / | + / | K L + M N * − O P ^ W * |
| U | + / | K L + M N * − O P ^ W * U |
| / | + / | K L + M N * − O P ^ W * U / |
| V | + / | K L + M N * − O P ^ W * U / V |
| * | + * | K L + M N * − O P ^ W * U / V / |
| T | + * | K L + M N * − O P ^ W * U / V / T |
| + | + | K L + M N * − O P ^ W * U / V / T * + |
| Q | + | K L + M N * − O P ^ W * U / V / T * + Q |
| end | | K L + M N * − O P ^ W * U / V / T * + Q + |

**Postfix:** `K L + M N * − O P ^ W * U / V / T * + Q +`

**(b) Handling precedence and parentheses.**

- Operators are kept on a stack; an incoming operator pops all operators of **higher or equal precedence** (left-associative) before pushing.
- `^` is **right-associative**, so it is not popped by another `^`.
- `(` is pushed; `)` pops operators until `(` is removed.

**(c) Abstract Data Type (ADT).** A **logical description of data and the operations** on it, hiding the implementation. Examples: **Stack** (push, pop, peek), **Queue** (enqueue, dequeue), **List** (insert, delete, traverse).

---

## Q16

**(a) Stack: array vs linked list.**

| Point | Array | Linked list |
|---|---|---|
| Size | fixed → overflow possible | dynamic, grows until memory ends |
| Memory | contiguous, no pointer overhead | extra pointer per node |
| Access | O(1) | O(1) at top |
| Implementation | simple | slightly more complex |
| Cache performance | better | poorer |

**(b) Pseudocode.**
```c
// Array
push(x): if (top == MAX-1) overflow; else st[++top] = x;
pop():   if (top == -1) underflow; else return st[top--];
peek():  return st[top];

// Linked list
push(x): n = new Node; n->data = x; n->next = top; top = n;
pop():   if (!top) underflow; t = top; x = t->data; top = top->next; free(t); return x;
peek():  return top->data;
```

---

## Q17

**(a) Double-ended queue (deque).** A queue in which **insertion and deletion are allowed at both the front and rear**. Example application: **browser history** (back/forward), **undo–redo**, **sliding-window maximum**.

**(b) Deque using a circular array** (`front = 0`, `rear = N−1`, `size = 0` initially; capacity `N`).
```c
int isEmpty() { return size == 0; }
int isFull()  { return size == N; }

void insertFront(int x) {
    if (isFull()) return;
    front = (front - 1 + N) % N;
    A[front] = x;
    size++;
}
```

**(c) Polynomial addition using arrays.**
`X1 = 3x + 5x² + 7x³` → coefficients by degree 0…3: `[0, 3, 5, 7]`
`X2 = 7 + 3x + 4x²` → `[7, 3, 4, 0]`
Add index-wise: `[7, 6, 9, 7]`
**X3 = 7 + 6x + 9x² + 7x³.**

---

## Q18

**(a) Infix, prefix, postfix.**

- **Infix:** operator between operands — `A + B`.
- **Prefix:** operator before operands — `+ A B`.
- **Postfix:** operator after operands — `A B +`.

**Why prefix/postfix?** They need **no parentheses** and no precedence rules; the order is unambiguous, so a computer can evaluate them with a simple stack in one left-to-right scan.

**(b) Evaluation of a postfix expression.**
```
for each token:
    if operand: push(value)
    else:
        b = pop(); a = pop()
        push(a operator b)
result = pop()
```

**(c) Evaluate `a b c * + d e f ^ / −` with a=2, b=3, c=4, d=16, e=2, f=3.**

| Step | Operation | Stack |
|---|---|---|
| a | push 2 | 2 |
| b | push 3 | 2,3 |
| c | push 4 | 2,3,4 |
| * | 3×4=12 | 2,12 |
| + | 2+12=14 | 14 |
| d | push 16 | 14,16 |
| e | push 2 | 14,16,2 |
| f | push 3 | 14,16,2,3 |
| ^ | 2³=8 | 14,16,8 |
| / | 16/8=2 | 14,2 |
| − | 14−2=12 | 12 |

**Answer = 12.**

---

## Q19

**(a) Iteration vs recursion.**

| Point | Iteration | Recursion |
|---|---|---|
| Definition | repeats using a loop | function calls itself |
| Memory | O(1) extra | O(depth) call-stack frames |
| Termination | loop condition | base case |
| Speed | faster (no call overhead) | slower |
| Code | longer for some problems | compact, natural for trees/divide-and-conquer |
| Risk | infinite loop | stack overflow |

**(b) Code examples.**
```c
// Direct recursion
int fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n-1);
}

// Indirect recursion
int isEven(int n) { if (n == 0) return 1; return isOdd(n-1); }
int isOdd(int n)  { if (n == 0) return 0; return isEven(n-1); }

// Tail recursion: recursive call is the last operation
int factTail(int n, int acc) {
    if (n <= 1) return acc;
    return factTail(n-1, n*acc);
}
```

---

## Q20

**(a) Tower of Hanoi.**
```
hanoi(n, src, aux, dst):
    if n == 1: move disk 1 from src to dst
    else:
        hanoi(n-1, src, dst, aux)
        move disk n from src to dst
        hanoi(n-1, aux, src, dst)
```
**3 disks (A = source, B = auxiliary, C = destination), 2³−1 = 7 moves:**

| Move | Disk | From → To |
|---|---|---|
| 1 | 1 | A → C |
| 2 | 2 | A → B |
| 3 | 1 | C → B |
| 4 | 3 | A → C |
| 5 | 1 | B → A |
| 6 | 2 | B → C |
| 7 | 1 | A → C |

**(b) Factorial by direct and indirect recursion.**
```c
// Direct
int fact(int n) { if (n <= 1) return 1; return n * fact(n-1); }

// Indirect: factA calls factB and vice versa
int factA(int n) { if (n <= 1) return 1; return n * factB(n-1); }
int factB(int n) { if (n <= 1) return 1; return n * factA(n-1); }
```
Both compute `n!`; in indirect recursion the call alternates between two functions.

---

## Q21

**(a) Principles of recursion.**

- **Base case** — directly solvable, stops recursion.
- **Recursive case** — problem is reduced to a **smaller subproblem** of the same type.
- **Progress** — each call must move toward the base case.
- **Call stack** — each call's state is saved until it returns.

**Advantages:** concise code; natural for trees, graphs, divide-and-conquer, backtracking.
**Disadvantages:** call overhead; stack space; risk of stack overflow; naive recursion can be exponential (e.g., Fibonacci).

**(b) Recursive Fibonacci.**
```c
int fib(int n) {
    if (n == 0) return 0;
    if (n == 1) return 1;
    return fib(n-1) + fib(n-2);
}
```
**Trace for n = 5:**
```
fib(5) = fib(4) + fib(3)
       = (fib(3)+fib(2)) + (fib(2)+fib(1))
       = ((fib(2)+fib(1))+(fib(1)+fib(0))) + ((fib(1)+fib(0))+1)
       = ((1+1)+(1+0)) + ((1+0)+1)
       = 3 + 2 = 5
```
Series (0,1,1,2,3) for 5 terms; with `F1=1,F2=1` the series is 1,1,2,3,5.

**(c) Tail recursion.** The recursive call is the **last operation**; its result is returned immediately, so the compiler can reuse the current stack frame (loop-like).
```c
int factTail(int n, int acc) {
    if (n <= 1) return acc;
    return factTail(n-1, n*acc);
}
```
Ordinary `fact(n)` multiplies **after** the call returns; tail-recursive `factTail` carries the result in `acc` and does no work after the call.

---

## Q22

**(a) Traversals (structure given in the question).**
```c
void inorder(tree *root) {
    if (!root) return;
    inorder(root->left);
    printf("%d ", root->val);
    inorder(root->right);
}
void preorder(tree *root) {
    if (!root) return;
    printf("%d ", root->val);
    preorder(root->left);
    preorder(root->right);
}
void postorder(tree *root) {
    if (!root) return;
    postorder(root->left);
    postorder(root->right);
    printf("%d ", root->val);
}
```
Each visits every node once → **O(n)** time; recursion stack **O(h)**.

**(b) Tree in the figure:** root 45; left 39 (left 12 (left 10, right 34 (left 32))); right 56 (left 54, right 78 (left 67, right 89 (left 81))).

- **Inorder:** 10, 12, 32, 34, 39, 45, 54, 56, 67, 78, 81, 89
- **Preorder:** 45, 39, 12, 10, 34, 32, 56, 54, 78, 67, 89, 81
- **Postorder:** 10, 32, 34, 12, 39, 54, 67, 81, 89, 78, 56, 45

---

## Q23

**(a) Functions.**
```c
int countLeafNodes(tree *root) {
    if (!root) return 0;
    if (!root->left && !root->right) return 1;
    return countLeafNodes(root->left) + countLeafNodes(root->right);
}

int countTotalNumberOfNodes(tree *root) {
    if (!root) return 0;
    return 1 + countTotalNumberOfNodes(root->left)
             + countTotalNumberOfNodes(root->right);
}
```

**(b) Full binary tree with n nodes.** Every internal node has exactly 2 children.
`n = I + L` and edges `n−1 = 2I` → **I = (n−1)/2**, **L = (n+1)/2**.

**(c) Binary heap of height h.**

- **Minimum:** `2^h` nodes — levels 0…h−1 are completely filled (`2^h − 1`) plus one node at level h.
- **Maximum:** `2^(h+1) − 1` nodes — all levels 0…h completely filled.
(Height counted as number of edges on the longest root-to-leaf path.)

---

## Q24

**(a) Graph in the figure (directed).** Edges:
`A→B, A→D, B→E, C→B, C→F, D→C, D→F, E→C, F→B, F→G, F→H, G→E, G→H`.

**Adjacency list:**
```
A: B, D
B: E
C: B, F
D: C, F
E: C
F: B, G, H
G: E, H
H: —
```

**Adjacency matrix** (order A B C D E F G H):

| | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| A | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 |
| B | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| C | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 0 |
| D | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 0 |
| E | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| F | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1 |
| G | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| H | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

**(b) BST construction: 98, 2, 48, 12, 56, 32, 4, 67, 23, 87, 21, 55, 46.**

| Key | Placement |
|---|---|
| 98 | root |
| 2 | left of 98 |
| 48 | right of 2 |
| 12 | left of 48 |
| 56 | right of 48 |
| 32 | right of 12 |
| 4 | left of 12 |
| 67 | right of 56 |
| 23 | left of 32 |
| 87 | right of 67 |
| 21 | left of 23 |
| 55 | left of 56 |
| 46 | right of 32 |

```
            98
           /
          2
           \
            48
           /  \
         12    56
        / \    / \
       4  32  55  67
          / \       \
        23  46      87
       /
      21
```

**Delete 23:** it has only a left child 21 → replace 23 by 21.
**Delete 56:** two children → replace by inorder successor **67** (67 has no left child); 67 keeps right child 87, and left child 55.
**Delete 2:** only right child 48 → replace 2 by 48.

**Final BST:**
```
        98
       /
      48
     /  \
   12    67
  / \    / \
 4  32  55  87
    / \
   21 46
```

---

## Q25

**(a) Search in a BST.**
```c
int search(node *root, int key) {
    while (root) {
        if (key == root->val) return 1;
        root = (key < root->val) ? root->left : root->right;
    }
    return 0;
}
```
Time **O(h)**: best/balanced **O(log n)**, worst (skewed) **O(n)**; recursion uses O(h) stack.

**(b) AVL balance factor.** `BF = height(left) − height(right)`; possible values **−1, 0, +1**.

| Operation | BST (worst) | AVL (worst) |
|---|---|---|
| Insertion | O(n) | O(log n) |
| Searching | O(n) | O(log n) |
| Deletion | O(n) | O(log n) |

**Justification:** a BST can become a chain (height n); an AVL tree performs rotations to keep height **O(log n)** (at most ≈1.44 log₂(n+2)), so all three operations stay logarithmic.

---

## Q26

**(a) BFS.**
```
BFS(G, s):
  for each u in V: color[u] = WHITE; d[u] = ∞; parent[u] = NIL
  color[s] = GRAY; d[s] = 0; parent[s] = NIL
  Q = empty; enqueue(Q, s)
  while Q not empty:
      u = dequeue(Q)
      for each v in Adj[u]:
          if color[v] == WHITE:
              color[v] = GRAY; d[v] = d[u] + 1; parent[v] = u
              enqueue(Q, v)
      color[u] = BLACK
```
Complexity **O(V + E)**.

**Graph edges (from figure):** `G–A, A–B, A–C, A–D, B–D, B–E, B–F, B–H, E–C, F–H`.
**Source G.**

| Step | Dequeue | Enqueue (new) | Queue after step |
|---|---|---|---|
| 1 | — | G | G |
| 2 | G | A | A |
| 3 | A | B, C, D | B, C, D |
| 4 | B | E, F, H | C, D, E, F, H |
| 5 | C | — | D, E, F, H |
| 6 | D | — | E, F, H |
| 7 | E | — | F, H |
| 8 | F | — | H |
| 9 | H | — | empty |

**BFS order:** G, A, B, C, D, E, F, H.
**BFS tree edges:** G–A, A–B, A–C, A–D, B–E, B–F, B–H.

**(b)(i) DFS.**
```
DFS(G):
  time = 0
  for each u in V: color[u] = WHITE; parent[u] = NIL
  for each u in V:
      if color[u] == WHITE: DFS-VISIT(u)

DFS-VISIT(u):
  color[u] = GRAY; time++; d[u] = time
  for each v in Adj[u]:
      if color[v] == WHITE:
          parent[v] = u; DFS-VISIT(v)
  color[u] = BLACK; time++; f[u] = time
```
Time complexity **O(V + E)**.

**(b)(ii) Directed graph edges:** `1→2, 1→4, 2→3, 2→5, 3→5, 3→6, 4→2, 5→4`.
Adjacency in increasing order; DFS from **1**:
```
1 → 2 → 3 → 5 → 4   (4→2 is a back edge)
then 3 → 6
```
**DFS sequence:** 1, 2, 3, 5, 4, 6.

| Vertex | Discovery | Finish |
|---|---|---|
| 1 | 1 | 12 |
| 2 | 2 | 11 |
| 3 | 3 | 10 |
| 5 | 4 | 7 |
| 4 | 5 | 6 |
| 6 | 8 | 9 |

**Edge types:** tree edges `1→2, 2→3, 3→5, 5→4, 3→6`; back edge `4→2`; forward edges `1→4, 2→5`.

---

## Q27

**(a) Insert 40, 15, 65, 35, 55, 45, 75, 95, 85, 5, 30.**

**BST** — placement by comparisons:

| Key | Comparison path (from root) | Placed as |
|---|---|---|
| 40 | — | root |
| 15 | 40 → left | left child of 40 |
| 65 | 40 → right | right child of 40 |
| 35 | 40 → 15 → right | right child of 15 |
| 55 | 40 → 65 → left | left child of 65 |
| 45 | 40 → 65 → 55 → left | left child of 55 |
| 75 | 40 → 65 → right | right child of 65 |
| 95 | 40 → 65 → 75 → right | right child of 75 |
| 85 | 40 → 65 → 75 → 95 → left | left child of 95 |
| 5 | 40 → 15 → left | left child of 15 |
| 30 | 40 → 15 → 35 → left | left child of 35 |

```
        40
       /  \
     15    65
    / \    / \
   5  35  55  75
      /   /     \
    30   45      95
                 /
                85
```

**AVL** — rotations:

- After 45: node 65 is left-heavy (**LL**) → **right rotation at 65**; 55 becomes root of that subtree.
- After 95: node 65 is right-heavy (**RR**) → **left rotation at 65**; 75 moves up.
- After 85: node 55 is right-heavy (**RR**) → **left rotation at 55**; 75 moves up.
- 5 and 30 cause no imbalance.

```
        40
       /  \
     15    75
    / \   /  \
   5  35 55  95
      /  / \  /
    30  45 65 85
```

**(b) Delete 65 from the BST.**
65 has two children; its inorder successor is **75** (leftmost node of the right subtree).
Replace 65 by 75; 75's left becomes 55, right remains 95 (with 85).
```
        40
       /  \
     15    75
    / \   /  \
   5  35 55  95
      /  /    /
    30  45   85
```

---

## Q28

**(a) Insert into a BST.**
```c
node* insert(node *root, int key) {
    if (!root) {
        node *n = malloc(sizeof(node));
        n->val = key; n->left = n->right = NULL;
        return n;
    }
    if (key < root->val) root->left = insert(root->left, key);
    else if (key > root->val) root->right = insert(root->right, key);
    return root;
}
```
Best case **O(1)** (empty tree/first level), average **O(log n)**, worst **O(n)** (skewed tree).

**(b) Delete from a BST.**
```c
node* deleteNode(node *root, int key) {
    if (!root) return NULL;
    if (key < root->val)      root->left  = deleteNode(root->left, key);
    else if (key > root->val) root->right = deleteNode(root->right, key);
    else {
        if (!root->left)  { node *t = root->right; free(root); return t; }
        if (!root->right) { node *t = root->left;  free(root); return t; }
        node *t = minValue(root->right);       // inorder successor
        root->val = t->val;
        root->right = deleteNode(root->right, t->val);
    }
    return root;
}
```
Handles leaf (0 children), one child, and two children (replace by successor). Time **O(h)**.

---

## Q29

**(a) BST vs AVL.**

| Point | BST | AVL |
|---|---|---|
| Definition | binary tree with left < node < right | height-balanced BST |
| Balance factor | not restricted | −1, 0, +1 only |
| Height (worst) | O(n) | O(log n) |
| Search/insert/delete (worst) | O(n) | O(log n) |
| Rebalancing | none | rotations (LL, RR, LR, RL) |
| Implementation | simple | more complex |

**(b) AVL with 96, 3, 43; insert 27, 35; delete 35.**

- 96 root; 3 left; 43 right of 3 → 96 is **left-heavy** and 3 is right-heavy (**LR**) → left rotate 3, right rotate 96 → **43 root**, left 3, right 96.
- Insert 27 → right of 3.
- Insert 35 → right of 27 → node 3 becomes right-heavy (**RR**) → **left rotation at 3** → 27 with left 3, right 35.

```
      43
     /  \
    27   96
   /  \
  3   35
```

- **Delete 35** (leaf) → simply remove it.

```
      43
     /  \
    27   96
   /
  3
```

---

## Q30

**(a) Binary Search Tree.** A binary tree in which for every node:

- all keys in the **left subtree < node's key**,
- all keys in the **right subtree > node's key**,
- left and right subtrees are also BSTs (distinct keys).
Its **inorder traversal is sorted**.

**(b) Valid probe sequences for 363 (keys 1…1000).**

| Sequence | Verdict | Reason |
|---|---|---|
| (i) 2, 252, 401, 398, 330, 344, 397, 363 | **Valid** | every move keeps 363 inside the current lower/upper bounds |
| (ii) 924, 220, 911, 244, 898, 258, 362, 363 | **Valid** | bounds are respected at each step |
| (iii) 925, 202, 911, 240, 912, 245, 363 | **Invalid** | after going left of 911 (to 240), a later key 912 > 911 cannot lie in that left subtree |
| (iv) 2, 399, 387, 219, 266, 382, 381, 278, 363 | **Valid** | 363 satisfies all ancestor bounds |
| (v) 935, 278, 347, 621, 299, 392, 358, 363 | **Invalid** | after going right of 347 (to 621), a later key 299 < 347 cannot lie in that right subtree |

**Rule used:** moving left sets an upper bound; moving right sets a lower bound; every later key must stay inside the current `(low, high)` interval.

**(c) BST from inorder and postorder.**
Inorder: `20 30 50 75 80 100 180 190 195 200 250 295`
Postorder: `30 20 75 80 50 195 190 200 180 295 250 100`

- Root = last of postorder = **100**; inorder splits into left `[20 30 50 75 80]`, right `[180 190 195 200 250 295]`.
- Left subtree postorder `[30 20 75 80 50]` → root **50**; left `[20 30]` → root **20** (right child 30); right `[75 80]` → root **80** (left child 75).
- Right subtree postorder `[195 190 200 180 295 250]` → root **250**; left part root **180**, right child **295**.
- Subtree 180: inorder `[180 190 195 200]`, postorder `[195 190 200 180]` → root 180, no left; right subtree root **200**, whose left subtree root **190** with right child **195**.

```
            100
           /   \
         50     250
        /  \    /  \
      20   80  180  295
        \  /      \
        30 75      200
                  /
                190
                  \
                  195
```

---

## Q31

**Binary tree types.**

**(i) Full (strict) binary tree** — every node has **0 or 2 children**.
```
      A
     / \
    B   C
       / \
      D   E
```

**(ii) Complete binary tree** — all levels full except possibly the last, and the last level is filled **from left to right**.
```
       A
     /   \
    B     C
   / \   /
  D   E F
```

**(iii) Perfect binary tree** — all internal nodes have 2 children and **all leaves are at the same level**.
```
       A
     /   \
    B     C
   / \   / \
  D   E F   G
```

**(iv) Skewed binary tree** — every node has only one child (left-skewed or right-skewed).
```
A
 \
  B
   \
    C
```

---

## Q32

**(a) Binary search in a sorted array.**
```c
int binarySearch(int A[], int n, int x) {
    int lo = 0, hi = n-1;
    while (lo <= hi) {
        int mid = lo + (hi - lo)/2;
        if (A[mid] == x) return mid;
        if (A[mid] < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
```
Each step halves the search space → **O(log n)** time, **O(1)** space.

**(b) Quick Sort on `10, 100, 85, 65, 95, 150, 75, 80`** (pivot = first element, two-pointer partition).

Initial: `10 100 85 65 95 150 75 80`

- **Pass 1 — pivot 10:** no element is smaller; 10 stays at index 1.
  `10 | 100 85 65 95 150 75 80`

- **Pass 2 — pivot 100:** swap 150 with 80, then swap 100 with 75; pivot 100 goes to its place.
  `10 75 85 65 95 80 100 150`

- **Pass 3 — pivot 75** (subarray 75 85 65 95 80): 65 moves left of 75.
  `10 65 75 85 95 80 100 150`

- **Pass 4 — pivot 85** (subarray 85 95 80): 80 moves left of 85.
  `10 65 75 80 85 95 100 150`

- **Pass 5 — pivot 150** (subarray 150 100): swap → sorted.

**Sorted array:** `10 65 75 80 85 95 100 150`.

---

## Q33

**(a) Folding method, table of 100 locations (2-digit fold).**

- `500098 → 50 + 00 + 98 = 148 → 148 mod 100 = 48`
- `351899 → 35 + 18 + 99 = 152 → 152 mod 100 = 52`
- `777709 → 77 + 77 + 09 = 163 → 163 mod 100 = 63`

(If 3-digit folding is used: 98, 50, 86.)

**(b) Why double hashing is preferred over linear/quadratic probing.**

- **Linear probing:** `h(k,i) = (h(k)+i) mod m` → **primary clustering**; long runs of occupied slots.
- **Quadratic probing:** `h(k,i) = (h(k)+c₁i+c₂i²) mod m` → removes primary clustering but causes **secondary clustering** (keys with the same `h(k)` follow the same probe sequence).
- **Double hashing:** `h(k,i) = (h₁(k) + i·h₂(k)) mod m`, with `h₂(k)` relatively prime to `m`. The probe sequence depends on the **key**, so different keys that collide at `h₁` take different paths → **fewer collisions, better distribution**, close to uniform hashing.

**Example (m = 13):** `h₁(k)=k mod 13`, `h₂(k)=1+(k mod 12)`.
Keys 18 and 31: `h₁(18)=h₁(31)=5`, but `h₂(18)=7`, `h₂(31)=8`; probe sequences: 5,12,6,… and 5,0,8,… — they separate immediately, unlike linear probing.
**Second example (m = 7, keys 10, 17, 24 all with h₁ = 3):** linear probing gives slots 3, 4, 5 (one cluster); double hashing with steps 5, 6, 1 gives 3, 2, 4 — the keys spread out.

---

## Q34

**(a) Heap Sort.**

1. Build a **max-heap** from the array.
2. Swap the root (maximum) with the last element; reduce heap size by 1.
3. **Heapify** the new root; repeat until one element remains.

**Example:** `[4, 10, 3, 5, 1]`

- Build max-heap → `[10, 5, 3, 4, 1]`
- Swap 10 with 1 → `[1, 5, 3, 4, 10]`; heapify → `[5, 4, 3, 1, 10]`
- Swap 5 with 1 → `[1, 4, 3, 5, 10]`; heapify → `[4, 1, 3, 5, 10]`
- Swap 4 with 3 → `[3, 1, 4, 5, 10]`; heapify → `[3, 1, 4, 5, 10]`
- Swap 3 with 1 → `[1, 3, 4, 5, 10]` — sorted.

**Complexity:** Build heap **O(n)**, each of the n extractions costs **O(log n)** → **O(n log n)** in all cases; **O(1)** extra space; **not stable**.

**(b) Merge Sort.**

1. **Divide** the array into two halves.
2. Recursively sort each half.
3. **Merge** the two sorted halves into one sorted array.

**Example:** `38, 27, 43, 3, 9, 82, 10`
```
Divide:  [38,27,43,3] [9,82,10]
       [38,27][43,3] [9,82][10]
Merge:  [27,38][3,43] [9,82][10]
        [3,27,38,43] [9,10,82]
        [3,9,10,27,38,43,82]
```
**Complexity:** `T(n) = 2T(n/2) + O(n)` → **O(n log n)** in all cases; **O(n)** extra space; **stable**.

---

## Q35

**(a) Working.**

- **Quick Sort:** choose a **pivot**; partition the array so that elements ≤ pivot are on the left and > pivot on the right; recursively sort the two parts. No merge step.
- **Merge Sort:** divide the array into halves until single elements; then **merge** sorted halves pairwise.

**(b) Comparison.**

| Point | Quick Sort | Merge Sort |
|---|---|---|
| Best / average | O(n log n) | O(n log n) |
| Worst | O(n²) (bad pivot) | O(n log n) |
| Space | O(log n) average, O(n) worst (stack); in-place | O(n) extra |
| Stable | No | Yes |
| Preferred when | arrays, average case, memory limited | stability needed, linked lists, external sorting, guaranteed worst case |

---

## Q36

**(a) Collision resolution techniques.**

**Open addressing** — all keys stay in the table; on collision, probe other slots.

- **Linear probing:** `(h(k)+i) mod m`; simple, but **primary clustering**.
- **Quadratic probing:** `(h(k)+c₁i+c₂i²) mod m`; reduces primary clustering, causes **secondary clustering**; may not visit all slots.
- **Double hashing:** `(h₁(k)+i·h₂(k)) mod m`; best distribution, needs a second hash function.

**Chaining (separate chaining)** — each table slot points to a **linked list** of all keys hashed there; load factor can exceed 1.

| Technique | Advantage | Disadvantage |
|---|---|---|
| Linear probing | simple, cache-friendly | primary clustering |
| Quadratic probing | less clustering | secondary clustering, may miss slots |
| Double hashing | near-uniform distribution | extra computation |
| Chaining | easy insertion/deletion, handles high load | extra pointers/memory, cache misses |

**(b) Examples.**

- **Linear probing**, `m = 10`, `h(k)=k mod 10`: insert 12→2; 22→2 collision→3; 32→2→3→4. A cluster forms at 2–4.
- **Chaining**, same keys: slot 2 holds the list `12 → 22 → 32`; no probing.
- **Double hashing**, `m = 13`: 18 and 31 both hash to 5 but use different steps (7 and 8), so they do not follow the same cluster.

---

## Q37

**(a) Binary search process.**

1. Arrays must be **sorted**; maintain `low` and `high`.
2. Compute `mid = (low+high)/2`.
3. If `A[mid] == key` → found.
4. If `A[mid] < key` → search right half (`low = mid+1`); else search left half (`high = mid-1`).
5. Repeat until found or `low > high`.

**(b) Linear vs binary search.**

| Point | Linear search | Binary search |
|---|---|---|
| Time (worst) | O(n) | O(log n) |
| Data order | any order | must be **sorted** |
| Access | sequential (works on linked list) | needs **random access** (array) |
| Best case | O(1) | O(1) |

**Conditions for binary search:** data is sorted and stored in a structure supporting direct indexing (array); it cannot be used efficiently on a linked list.

---

## Q38

**(a) Heap Sort working.** Build a **max-heap**; repeatedly swap the root (largest) with the last element, shrink the heap, and **heapify** the root. After n−1 iterations the array is sorted ascending. Complexity **O(n log n)**, in-place, not stable.

**(b) Build max heap from `9, 18, 7, 26, 2, 14, 3, 30, 1`.**

| Step (index) | Action | Array |
|---|---|---|
| Start | — | 9, 18, 7, 26, 2, 14, 3, 30, 1 |
| i=4 (26) | swap with child 30 | 9, 18, 7, **30**, 2, 14, 3, **26**, 1 |
| i=3 (7) | swap with child 14 | 9, 18, **14**, 30, 2, **7**, 3, 26, 1 |
| i=2 (18) | swap with child 30; then 18 with 26 | 9, **30**, 14, **18**, 2, 7, 3, **26**, 1 → 9, 30, 14, **26**, 2, 7, 3, **18**, 1 |
| i=1 (9) | swap with 30; then 9 with 26; then 9 with 18 | **30**, 26, 14, **18**, 2, 7, 3, **9**, 1 |

**Max heap:** `30, 26, 14, 18, 2, 7, 3, 9, 1`.

**(c) Comparison.**

| Algorithm | Best | Average | Worst | Space | Stable |
|---|---|---|---|---|---|
| Bubble | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | No |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) | No |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | No |

---

## Q39

**(a) Linear probing, table size 7, `h(k)=k mod 7`, probes `(h(k)+i) mod 7`.**

| Key | h(k) | Probe sequence | Slot |
|---|---|---|---|
| 73 | 3 | 3 | 3 |
| 93 | 2 | 2 | 2 |
| 40 | 5 | 5 | 5 |
| 47 | 5 | 5, 6 | 6 |
| 10 | 3 | 3, 4 | 4 |
| 55 | 6 | 6, 0 | 0 |
| 63 | 0 | 0, 1 | 1 |

**Final table:**

| Index | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Key | 55 | 63 | 93 | 73 | 10 | 40 | 47 |

**(b) Recursive binary search.**
```c
int bsearch(int A[], int lo, int hi, int x) {
    if (lo > hi) return -1;
    int mid = lo + (hi - lo)/2;
    if (A[mid] == x) return mid;
    if (A[mid] < x) return bsearch(A, mid+1, hi, x);
    return bsearch(A, lo, mid-1, x);
}
```

**(c) Recurrence analysis.**
`T(n) = T(n/2) + c`, `T(1) = 1`.
Unfolding: `T(n) = c log₂n + 1` → **O(log n)**.

---

## Q40

**(a) Sequential search when the element occurs twice.**
Let the two occurrences be at two distinct random positions. The search stops at the **earlier** position, `min(i,j)`.
`E[min] = Σ_{k=0}^{n−1} P(min > k) = Σ_{k=0}^{n−1} C(n−k,2)/C(n,2)`
`= C(n+1,3)/C(n,2) = [(n+1)n(n−1)/6] / [n(n−1)/2] = (n+1)/3`.
Hence the expected number of comparisons is **(n+1)/3**.

**(b) Heap sort pseudocode for 0-based indexing.**
```
MAX-HEAPIFY(A, i, n):
    l = 2i + 1; r = 2i + 2; largest = i
    if l < n and A[l] > A[largest]: largest = l
    if r < n and A[r] > A[largest]: largest = r
    if largest != i:
        swap A[i], A[largest]
        MAX-HEAPIFY(A, largest, n)

BUILD-MAX-HEAP(A):
    n = A.length
    for i = floor(n/2) - 1 downto 0:
        MAX-HEAPIFY(A, i, n)

HEAPSORT(A):
    BUILD-MAX-HEAP(A)
    for i = A.length - 1 downto 1:
        swap A[0], A[i]
        MAX-HEAPIFY(A, 0, i)
```
Parent/child: `parent(i)=⌊(i−1)/2⌋`, `left=2i+1`, `right=2i+2`.

**(c) Heap with index starting at 1.**
(i) Left child of 5 → **10**.
(ii) Right child of 21 → **43**.
(iii) Parent of j → **⌊j/2⌋**.
(iv) Rightmost parent index = 100 = `⌊n/2⌋` → **n = 200 or 201**.

---

## Q41

**(a) Bubble sort trace on `5, 3, 8, 9, 1, 7, 0, 2, 6, 4`.**

| Pass | Array after the pass |
|---|---|
| 1 | 3, 5, 8, 1, 7, 0, 2, 6, 4, **9** |
| 2 | 3, 5, 1, 7, 0, 2, 6, 4, **8, 9** |
| 3 | 3, 1, 5, 0, 2, 6, 4, **7, 8, 9** |
| 4 | 1, 3, 0, 2, 5, 4, **6, 7, 8, 9** |
| 5 | 1, 0, 2, 3, 4, **5, 6, 7, 8, 9** |
| 6 | 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 (no swaps) |

Each pass compares adjacent elements and swaps if the left one is larger; the largest remaining element “bubbles” to the end.

**(b) Insertion sort after two iterations on `5, 3, 8, 9, 1, 7, 0, 2, 6, 4`.**

- Iteration 1: insert 3 → `3, 5, 8, 9, 1, 7, 0, 2, 6, 4`
- Iteration 2: insert 8 → already in place.

**Result:** `3, 5, 8, 9, 1, 7, 0, 2, 6, 4`.

**(c) Partitioning in Quick Sort.**
Choose a **pivot**. Use two pointers: left pointer moves right while elements are ≤ pivot; right pointer moves left while elements are > pivot; swap out-of-place pairs. When the pointers cross, place the pivot at its correct position. All elements left of the pivot are ≤ pivot, all right are > pivot; then recurse on both parts. Partitioning one subarray costs **O(n)**; worst-case total **O(n²)**, average **O(n log n)**.

---

### Quick Revision — Key Complexities

| Structure / Operation | Complexity |
|---|---|
| Array index access | O(1) |
| Array insert/delete at position | O(n) |
| Singly/doubly linked list insert/delete (pointer known) | O(1) |
| Stack push/pop/peek | O(1) |
| Queue enqueue/dequeue | O(1) |
| BST search/insert/delete (average) | O(log n) |
| BST search/insert/delete (worst) | O(n) |
| AVL search/insert/delete | O(log n) |
| BFS / DFS | O(V + E) |
| Binary search | O(log n) |
| Merge / Heap sort | O(n log n) |
| Quick sort (average / worst) | O(n log n) / O(n²) |
| Bubble / Insertion / Selection sort | O(n²) |
