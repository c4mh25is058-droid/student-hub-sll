/* ============================================================================
 * STUDENT HUB — Student Record Management System Using Singly Linked List
 * Language: Standard C (C99 / C11) — No external libraries required
 *
 * Compile & Run (GCC / MinGW):
 *   gcc -Wall -Wextra -std=c11 student_linked_list.c -o student_hub
 *   ./student_hub            (Linux / macOS)
 *   student_hub.exe          (Windows)
 *
 * Data Structure:
 *   Singly Linked List implemented from scratch using dynamic memory
 *   allocation (malloc / free) and explicit `head` & `next` pointers.
 * ============================================================================ */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define DATA_FILE "students.txt"
#define MAX_NAME  64
#define MAX_USN   24
#define MAX_DEPT  16
#define MAX_PHONE 16
#define MAX_EMAIL 80

/* ---------- Student Data Structure ---------- */
typedef struct Student {
    char name[MAX_NAME];
    char usn[MAX_USN];
    char department[MAX_DEPT];
    int  semester;
    char phone[MAX_PHONE];
    char email[MAX_EMAIL];
    float attendance;
} Student;

/* ---------- Singly Linked List Node ---------- */
typedef struct Node {
    Student student;
    struct Node* next;   /* Pointer to the next node in memory (or NULL) */
} Node;

/* ---------- Singly Linked List Wrapper ---------- */
typedef struct StudentLinkedList {
    Node* head;          /* Pointer to the very first node */
    int   size;          /* Number of active nodes in the list */
} StudentLinkedList;

/* ---------- Helper Functions ---------- */

/* Remove trailing newline left by fgets */
static void trimNewline(char* str) {
    size_t len = strlen(str);
    while (len > 0 && (str[len - 1] == '\n' || str[len - 1] == '\r')) {
        str[len - 1] = '\0';
        len--;
    }
}

/* Convert a string to uppercase in place (used for USN & Department) */
static void toUpperCase(char* str) {
    for (size_t i = 0; str[i] != '\0'; i++) {
        str[i] = (char)toupper((unsigned char)str[i]);
    }
}

/* Case-insensitive substring check */
static int containsIgnoreCase(const char* haystack, const char* needle) {
    if (needle[0] == '\0') return 1;
    for (size_t i = 0; haystack[i] != '\0'; i++) {
        size_t j = 0;
        while (haystack[i + j] != '\0' && needle[j] != '\0' &&
               tolower((unsigned char)haystack[i + j]) ==
               tolower((unsigned char)needle[j])) {
            j++;
        }
        if (needle[j] == '\0') return 1;
    }
    return 0;
}

/* Case-insensitive exact string comparison */
static int equalsIgnoreCase(const char* a, const char* b) {
    size_t i = 0;
    while (a[i] != '\0' && b[i] != '\0') {
        if (tolower((unsigned char)a[i]) != tolower((unsigned char)b[i])) {
            return 0;
        }
        i++;
    }
    return a[i] == b[i];
}

/* Read a line safely from stdin */
static void readLine(const char* prompt, char* buffer, size_t size) {
    printf("%s", prompt);
    if (fgets(buffer, (int)size, stdin) == NULL) {
        buffer[0] = '\0';
        return;
    }
    trimNewline(buffer);
}

/* Validate 10-digit phone number */
static int isValidPhone(const char* phone) {
    if (strlen(phone) != 10) return 0;
    for (int i = 0; i < 10; i++) {
        if (!isdigit((unsigned char)phone[i])) return 0;
    }
    return 1;
}

/* Basic email format validation */
static int isValidEmail(const char* email) {
    const char* at = strchr(email, '@');
    if (at == NULL || at == email) return 0;
    const char* dot = strchr(at + 1, '.');
    return (dot != NULL && dot > at + 1 && dot[1] != '\0');
}

/* ---------- Core Singly Linked List Operations ---------- */

/* Initialize an empty list: head = NULL, size = 0 */
void initList(StudentLinkedList* list) {
    list->head = NULL;
    list->size = 0;
}

/* Create a new Node dynamically on the heap using malloc() */
Node* createNode(const Student* student) {
    Node* newNode = (Node*)malloc(sizeof(Node));
    if (newNode == NULL) {
        fprintf(stderr, "ERROR: Memory allocation failed (malloc returned NULL).\n");
        return NULL;
    }
    newNode->student = *student;
    newNode->next = NULL;
    return newNode;
}

/* Search by USN: O(n) linear traversal from HEAD to NULL */
Node* searchStudent(const StudentLinkedList* list, const char* usn) {
    Node* current = list->head;
    while (current != NULL) {
        if (equalsIgnoreCase(current->student.usn, usn)) {
            return current;   /* Match found */
        }
        current = current->next;
    }
    return NULL;              /* Reached NULL — not found */
}

/* Insert a new student node at the END of the list: O(n) */
int addStudent(StudentLinkedList* list, const Student* student) {
    /* Reject duplicate USN by traversing existing nodes */
    if (searchStudent(list, student->usn) != NULL) {
        printf("\n[!] Duplicate USN '%s' already exists. Insertion cancelled.\n",
               student->usn);
        return 0;
    }

    Node* newNode = createNode(student);
    if (newNode == NULL) return 0;

    /* Case 1: Empty list — new node becomes HEAD */
    if (list->head == NULL) {
        list->head = newNode;
    } else {
        /* Case 2: Traverse until last node (where current->next == NULL) */
        Node* current = list->head;
        while (current->next != NULL) {
            current = current->next;
        }
        current->next = newNode;
    }

    list->size++;
    return 1;
}

/* Delete a student node by USN: O(n)
 * Handles:
 *   1. Empty list
 *   2. Deleting the HEAD node (head = head->next; free(temp);)
 *   3. Deleting a middle or tail node (prev->next = current->next; free(current);) */
int deleteStudent(StudentLinkedList* list, const char* usn) {
    if (list->head == NULL) {
        printf("\n[!] List is empty (HEAD -> NULL). Nothing to delete.\n");
        return 0;
    }

    Node* current = list->head;
    Node* prev = NULL;

    /* Case 1: Target node is HEAD */
    if (equalsIgnoreCase(current->student.usn, usn)) {
        list->head = current->next;
        printf("\n[OK] Deleted HEAD node '%s' (%s).\n",
               current->student.name, current->student.usn);
        printf("     Pointer update: head = head->next (%p)\n",
               (void*)list->head);
        free(current);
        list->size--;
        return 1;
    }

    /* Case 2: Traverse to locate target node and track previous node */
    while (current != NULL && !equalsIgnoreCase(current->student.usn, usn)) {
        prev = current;
        current = current->next;
    }

    if (current == NULL) {
        printf("\n[!] Student with USN '%s' not found (reached NULL).\n", usn);
        return 0;
    }

    /* Unlink target node and free its heap memory */
    prev->next = current->next;
    printf("\n[OK] Deleted node '%s' (%s).\n",
           current->student.name, current->student.usn);
    printf("     Pointer update: prev(%s)->next = %p\n",
           prev->student.usn, (void*)prev->next);
    free(current);
    list->size--;
    return 1;
}

/* Update student details by USN: O(n) */
int updateStudent(StudentLinkedList* list, const char* usn, const Student* updated) {
    Node* target = searchStudent(list, usn);
    if (target == NULL) {
        printf("\n[!] Student with USN '%s' not found.\n", usn);
        return 0;
    }

    /* Keep original USN immutable as primary key */
    strncpy(target->student.name, updated->name, MAX_NAME - 1);
    target->student.name[MAX_NAME - 1] = '\0';

    strncpy(target->student.department, updated->department, MAX_DEPT - 1);
    target->student.department[MAX_DEPT - 1] = '\0';

    target->student.semester = updated->semester;

    strncpy(target->student.phone, updated->phone, MAX_PHONE - 1);
    target->student.phone[MAX_PHONE - 1] = '\0';

    strncpy(target->student.email, updated->email, MAX_EMAIL - 1);
    target->student.email[MAX_EMAIL - 1] = '\0';

    target->student.attendance = updated->attendance;
    return 1;
}

/* Count students by traversing from HEAD to NULL: O(n) */
int countStudents(const StudentLinkedList* list) {
    int count = 0;
    Node* current = list->head;
    while (current != NULL) {
        count++;
        current = current->next;
    }
    return count;
}

/* Display all student records in a formatted table: O(n) */
void displayStudents(const StudentLinkedList* list) {
    if (list->head == NULL) {
        printf("\n  [Empty List] HEAD -> NULL (No student records found.)\n");
        return;
    }

    printf("\n+------+--------------+--------------------+-------+-----+------------+--------+\n");
    printf("| %-4s | %-12s | %-18s | %-5s | %-3s | %-10s | %-6s |\n",
           "Idx", "USN", "Student Name", "Dept", "Sem", "Phone", "Attend");
    printf("+------+--------------+--------------------+-------+-----+------------+--------+\n");

    Node* current = list->head;
    int index = 0;
    while (current != NULL) {
        printf("| %-4d | %-12s | %-18.18s | %-5s | %-3d | %-10s | %5.1f%% |\n",
               index,
               current->student.usn,
               current->student.name,
               current->student.department,
               current->student.semester,
               current->student.phone,
               current->student.attendance);
        current = current->next;
        index++;
    }
    printf("+------+--------------+--------------------+-------+-----+------------+--------+\n");
    printf("Total Nodes (via traversal): %d\n", index);
}

/* Visually print the linked list chain with real heap memory addresses */
void traverseList(const StudentLinkedList* list) {
    printf("\n--- Singly Linked List Pointer Visualization ---\n");
    printf("HEAD (%p)", (void*)list->head);

    Node* current = list->head;
    int steps = 0;
    while (current != NULL) {
        printf("\n   |\n   v\n");
        printf("[ Node %d @ %p | %-12s | %-10.10s | %-5s | next: %p ]",
               steps,
               (void*)current,
               current->student.usn,
               current->student.name,
               current->student.department,
               (void*)current->next);
        current = current->next;
        steps++;
    }

    printf("\n   |\n   v\n[ NULL ]\n");
    printf("Nodes traversed: %d | Reached NULL terminator.\n", steps);
}

/* Search by Student Name (linear traversal, prints all matches) */
void searchByName(const StudentLinkedList* list, const char* query) {
    Node* current = list->head;
    int index = 0;
    int found = 0;

    printf("\n--- Traversing from HEAD for name containing '%s' ---\n", query);
    while (current != NULL) {
        printf("  Step %d: Checking node %s (%s)...",
               index + 1, current->student.usn, current->student.name);
        if (containsIgnoreCase(current->student.name, query)) {
            printf(" MATCH!\n");
            printf("     -> Dept: %s | Sem: %d | Phone: %s | Email: %s | Att: %.1f%%\n",
                   current->student.department,
                   current->student.semester,
                   current->student.phone,
                   current->student.email,
                   current->student.attendance);
            found++;
        } else {
            printf(" no match, moving to next\n");
        }
        current = current->next;
        index++;
    }

    if (found == 0) {
        printf("Reached NULL. No student matched '%s'.\n", query);
    } else {
        printf("Traversal complete. Total matches found: %d\n", found);
    }
}

/* Free every allocated node to prevent memory leaks */
void freeList(StudentLinkedList* list) {
    Node* current = list->head;
    while (current != NULL) {
        Node* temp = current;
        current = current->next;
        free(temp);
    }
    list->head = NULL;
    list->size = 0;
}

/* ---------- File Persistence (Serialize / Reconstruct) ---------- */

void saveToFile(const StudentLinkedList* list, const char* filename) {
    FILE* fp = fopen(filename, "w");
    if (fp == NULL) {
        fprintf(stderr, "ERROR: Unable to open '%s' for writing.\n", filename);
        return;
    }

    /* Serialize by traversing from HEAD to NULL */
    Node* current = list->head;
    while (current != NULL) {
        fprintf(fp, "%s|%s|%s|%d|%s|%s|%.2f\n",
                current->student.usn,
                current->student.name,
                current->student.department,
                current->student.semester,
                current->student.phone,
                current->student.email,
                current->student.attendance);
        current = current->next;
    }
    fclose(fp);
}

int loadFromFile(StudentLinkedList* list, const char* filename) {
    FILE* fp = fopen(filename, "r");
    if (fp == NULL) return 0;   /* File doesn't exist yet (first launch) */

    char line[256];
    while (fgets(line, sizeof(line), fp) != NULL) {
        trimNewline(line);
        if (line[0] == '\0') continue;

        Student s;
        if (sscanf(line, "%23[^|]|%63[^|]|%15[^|]|%d|%15[^|]|%79[^|]|%f",
                   s.usn, s.name, s.department, &s.semester,
                   s.phone, s.email, &s.attendance) == 7) {
            /* Reconstruct node and link next pointer */
            addStudent(list, &s);
        }
    }
    fclose(fp);
    return 1;
}

/* Populate the 4 sample records on first launch */
void loadSampleStudents(StudentLinkedList* list) {
    const Student samples[4] = {
        { "Rahul", "1BM23CS001", "CSE",  3, "9876543210", "rahul.cs23@studenthub.edu", 92.5f },
        { "Kiran", "1BM23EC002", "ECE",  3, "9845012345", "kiran.ec23@studenthub.edu", 86.0f },
        { "Arun",  "1BM23IS003", "ISE",  5, "9900112233", "arun.is23@studenthub.edu",  79.5f },
        { "Priya", "1BM23AI004", "AIML", 4, "9741234567", "priya.ai23@studenthub.edu", 94.0f }
    };

    for (int i = 0; i < 4; i++) {
        addStudent(list, &samples[i]);
    }
}

/* ---------- Console Dashboard Stats ---------- */
void printDashboardStats(const StudentLinkedList* list) {
    int total = 0, cse = 0, ece = 0, other = 0;
    float sumAtt = 0.0f;

    Node* current = list->head;
    while (current != NULL) {
        total++;
        sumAtt += current->student.attendance;
        if (equalsIgnoreCase(current->student.department, "CSE")) {
            cse++;
        } else if (equalsIgnoreCase(current->student.department, "ECE")) {
            ece++;
        } else {
            other++;
        }
        current = current->next;
    }

    printf("\n=== STUDENT HUB DASHBOARD STATS ===\n");
    printf("  Total Students : %d\n", total);
    printf("  CSE Students   : %d\n", cse);
    printf("  ECE Students   : %d\n", ece);
    printf("  Other Dept.    : %d\n", other);
    printf("  Avg Attendance : %.1f%%\n", total > 0 ? (sumAtt / total) : 0.0f);
    printf("  HEAD Pointer   : %s\n", list->head ? list->head->student.usn : "NULL");
}

/* Read & validate a student record interactively */
static int inputStudentData(Student* s, int askUsn) {
    char temp[32];

    if (askUsn) {
        readLine("  USN / Roll Number : ", s->usn, sizeof(s->usn));
        toUpperCase(s->usn);
        if (strlen(s->usn) < 4) {
            printf("  [!] Please enter a valid USN.\n");
            return 0;
        }
    }

    readLine("  Student Name      : ", s->name, sizeof(s->name));
    if (strlen(s->name) < 2) {
        printf("  [!] Name must be at least 2 characters.\n");
        return 0;
    }

    readLine("  Department (CSE/ECE/ISE/AIML/ME/CIVIL): ", s->department, sizeof(s->department));
    toUpperCase(s->department);

    readLine("  Semester (1-8)    : ", temp, sizeof(temp));
    s->semester = atoi(temp);
    if (s->semester < 1 || s->semester > 8) {
        printf("  [!] Semester must be between 1 and 8.\n");
        return 0;
    }

    readLine("  Phone (10 digits) : ", s->phone, sizeof(s->phone));
    if (!isValidPhone(s->phone)) {
        printf("  [!] Phone must be exactly 10 digits.\n");
        return 0;
    }

    readLine("  Email Address     : ", s->email, sizeof(s->email));
    if (!isValidEmail(s->email)) {
        printf("  [!] Please enter a valid email address.\n");
        return 0;
    }

    readLine("  Attendance (0-100): ", temp, sizeof(temp));
    s->attendance = (float)atof(temp);
    if (s->attendance < 0.0f || s->attendance > 100.0f) {
        printf("  [!] Attendance must be between 0 and 100.\n");
        return 0;
    }

    return 1;
}

/* ---------- Main Interactive Menu ---------- */
int main(void) {
    StudentLinkedList list;
    initList(&list);

    /* Load persisted nodes from file; populate sample records on first run */
    if (!loadFromFile(&list, DATA_FILE)) {
        loadSampleStudents(&list);
        saveToFile(&list, DATA_FILE);
    }

    int choice = -1;
    char input[64];

    printf("==========================================================\n");
    printf("   STUDENT HUB — Singly Linked List Manager (C Edition)\n");
    printf("==========================================================\n");

    while (choice != 0) {
        printf("\nMenu:\n");
        printf("  1. Dashboard Statistics\n");
        printf("  2. Add Student (Insert at Tail)\n");
        printf("  3. View All Students\n");
        printf("  4. Search Student by USN\n");
        printf("  5. Search Student by Name\n");
        printf("  6. Update Student by USN\n");
        printf("  7. Delete Student by USN\n");
        printf("  8. Visualize Linked List (HEAD -> ... -> NULL)\n");
        printf("  9. Reset to Sample Students\n");
        printf("  0. Exit & Free Memory\n");

        readLine("\nEnter choice: ", input, sizeof(input));
        choice = atoi(input);

        if (choice == 1) {
            printDashboardStats(&list);
        } else if (choice == 2) {
            Student s;
            printf("\n--- Add New Student ---\n");
            if (inputStudentData(&s, 1) && addStudent(&list, &s)) {
                saveToFile(&list, DATA_FILE);
                printf("[OK] Node inserted at tail! Total nodes: %d\n",
                       countStudents(&list));
            }
        } else if (choice == 3) {
            displayStudents(&list);
        } else if (choice == 4) {
            char usn[MAX_USN];
            readLine("\nEnter USN to search: ", usn, sizeof(usn));
            toUpperCase(usn);
            Node* found = searchStudent(&list, usn);
            if (found != NULL) {
                printf("\n[FOUND @ %p]\n", (void*)found);
                printf("  Name       : %s\n", found->student.name);
                printf("  USN        : %s\n", found->student.usn);
                printf("  Department : %s\n", found->student.department);
                printf("  Semester   : %d\n", found->student.semester);
                printf("  Phone      : %s\n", found->student.phone);
                printf("  Email      : %s\n", found->student.email);
                printf("  Attendance : %.1f%%\n", found->student.attendance);
                printf("  Next Ptr   : %p\n", (void*)found->next);
            } else {
                printf("\n[!] Student with USN '%s' not found (reached NULL).\n", usn);
            }
        } else if (choice == 5) {
            char query[MAX_NAME];
            readLine("\nEnter Name to search: ", query, sizeof(query));
            searchByName(&list, query);
        } else if (choice == 6) {
            char usn[MAX_USN];
            Student updated;
            readLine("\nEnter USN to update: ", usn, sizeof(usn));
            toUpperCase(usn);
            if (searchStudent(&list, usn) == NULL) {
                printf("[!] USN '%s' not found.\n", usn);
            } else {
                printf("Enter updated details for %s:\n", usn);
                if (inputStudentData(&updated, 0) && updateStudent(&list, usn, &updated)) {
                    saveToFile(&list, DATA_FILE);
                    printf("[OK] Student node '%s' updated.\n", usn);
                }
            }
        } else if (choice == 7) {
            char usn[MAX_USN];
            readLine("\nEnter USN to delete: ", usn, sizeof(usn));
            toUpperCase(usn);
            if (deleteStudent(&list, usn)) {
                saveToFile(&list, DATA_FILE);
            }
        } else if (choice == 8) {
            traverseList(&list);
        } else if (choice == 9) {
            freeList(&list);
            loadSampleStudents(&list);
            saveToFile(&list, DATA_FILE);
            printf("[OK] Sample students reloaded into a fresh linked list.\n");
        } else if (choice == 0) {
            saveToFile(&list, DATA_FILE);
            freeList(&list);
            printf("\nAll linked list nodes freed safely. Goodbye!\n");
        } else {
            printf("\n[!] Invalid option. Please enter a number from 0 to 9.\n");
        }
    }

    return 0;
}
