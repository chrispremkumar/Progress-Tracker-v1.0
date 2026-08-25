/* =========================
   supabaseClient  CONFIGURATION
========================= */

const SUPABASE_URL =
  "https://hgjmcsaezuwumddpkedh.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_eKAPRcnNYvmjGImjwfkVPw_4xT-yMv5";


/* =========================
   CREATE SUPABASE CLIENT
========================= */

const supabaseClient =
  window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );


/* =========================
   APP DATA
========================= */

let currentUser = null;

let tasks = [];

let dailyGoals = [];

let weeklyGoals = [];

let monthlyGoals = [];


/* =========================
   START APPLICATION
========================= */

document.addEventListener(
  "DOMContentLoaded",
  async () => {

    setDefaultDates();

    await checkUserSession();

    listenForAuthChanges();

  }
);


/* =========================
   AUTH STATE
========================= */

function listenForAuthChanges() {

  supabaseClient.auth.onAuthStateChange(
    async (event, session) => {

      if (
        event === "SIGNED_OUT"
      ) {

        currentUser = null;

        clearAllData();

        showAuthScreen();

      }

      if (
        event === "SIGNED_IN" &&
        session?.user
      ) {

        currentUser =
          session.user;

      }

    }
  );

}


/* =========================
   CHECK EXISTING SESSION
========================= */

async function checkUserSession() {

  try {

    const {
      data,
      error
    } =
      await supabaseClient.auth.getSession();


    if (error) {

      console.error(error);

      showAuthScreen();

      return;

    }


    if (
      data.session &&
      data.session.user
    ) {

      currentUser =
        data.session.user;

      await startApp();

    } else {

      showAuthScreen();

    }

  } catch (error) {

    console.error(error);

    showAuthScreen();

  }

}


/* =========================
   SHOW LOGIN
========================= */

function showLogin() {

  document
    .getElementById("loginBox")
    .classList
    .remove("hidden");


  document
    .getElementById("signupBox")
    .classList
    .add("hidden");


  hideAuthMessage();

}


/* =========================
   SHOW SIGNUP
========================= */

function showSignup() {

  document
    .getElementById("signupBox")
    .classList
    .remove("hidden");


  document
    .getElementById("loginBox")
    .classList
    .add("hidden");


  hideAuthMessage();

}


/* =========================
   SIGN UP
========================= */

async function signupUser() {

  const email =
    document
      .getElementById("signupEmail")
      .value
      .trim();


  const password =
    document
      .getElementById("signupPassword")
      .value;


  const confirmPassword =
    document
      .getElementById(
        "signupConfirmPassword"
      )
      .value;


  if (!email || !password) {

    showAuthMessage(
      "Please enter email and password.",
      "error"
    );

    return;

  }


  if (
    password.length < 6
  ) {

    showAuthMessage(
      "Password must contain at least 6 characters.",
      "error"
    );

    return;

  }


  if (
    password !== confirmPassword
  ) {

    showAuthMessage(
      "Passwords do not match.",
      "error"
    );

    return;

  }


  try {

    const {
      data,
      error
    } =
      await supabaseClient.auth.signUp({
        email,
        password
      });


    if (error) {

      showAuthMessage(
        error.message,
        "error"
      );

      return;

    }


    document
      .getElementById("signupEmail")
      .value = "";


    document
      .getElementById("signupPassword")
      .value = "";


    document
      .getElementById(
        "signupConfirmPassword"
      )
      .value = "";


    if (
      data.session
    ) {

      showAuthMessage(
        "Account created successfully!",
        "success"
      );

      currentUser =
        data.user;

      await startApp();

    } else {

      showAuthMessage(
        "Account created successfully. Please check your email and confirm your account before logging in.",
        "success"
      );

    }

  } catch (error) {

    console.error(error);

    showAuthMessage(
      "Something went wrong.",
      "error"
    );

  }

}


/* =========================
   LOGIN
========================= */

async function loginUser() {

  const email =
    document
      .getElementById("loginEmail")
      .value
      .trim();


  const password =
    document
      .getElementById("loginPassword")
      .value;


  if (!email || !password) {

    showAuthMessage(
      "Please enter email and password.",
      "error"
    );

    return;

  }


  try {

    const {
      data,
      error
    } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });


    if (error) {

      showAuthMessage(
        error.message,
        "error"
      );

      return;

    }


    currentUser =
      data.user;


    await startApp();

  } catch (error) {

    console.error(error);

    showAuthMessage(
      "Login failed.",
      "error"
    );

  }

}


/* =========================
   LOGOUT
========================= */

async function logoutUser() {

  try {

    const {
      error
    } =
      await supabaseClient.auth.signOut();


    if (error) {

      alert(
        error.message
      );

      return;

    }


    currentUser = null;

    clearAllData();

    showAuthScreen();

  } catch (error) {

    console.error(error);

  }

}


/* =========================
   START APP
========================= */

async function startApp() {

  document
    .getElementById("loadingScreen")
    .classList
    .add("hidden");


  document
    .getElementById("authScreen")
    .classList
    .add("hidden");


  document
    .getElementById("app")
    .classList
    .remove("hidden");


  document
    .getElementById("userEmail")
    .textContent =
      currentUser.email;


  await loadAllData();

}


/* =========================
   SHOW AUTH SCREEN
========================= */

function showAuthScreen() {

  document
    .getElementById("loadingScreen")
    .classList
    .add("hidden");


  document
    .getElementById("app")
    .classList
    .add("hidden");


  document
    .getElementById("authScreen")
    .classList
    .remove("hidden");


  showLogin();

}


/* =========================
   AUTH MESSAGE
========================= */

function showAuthMessage(
  text,
  type
) {

  const message =
    document.getElementById(
      "authMessage"
    );


  message.textContent =
    text;


  message.className =
    "message " + type;

}


function hideAuthMessage() {

  document
    .getElementById("authMessage")
    .className =
      "message hidden";

}


/* =========================
   LOAD ALL DATA
========================= */

async function loadAllData() {

  if (!currentUser) return;


  try {

    const [
      taskResult,
      dailyResult,
      weeklyResult,
      monthlyResult
    ] =
      await Promise.all([

        supabaseClient 
          .from("study_tasks")
          .select("*")
          .order(
            "date",
            {
              ascending: true
            }
          ),

        supabaseClient 
          .from("daily_goals")
          .select("*")
          .order(
            "date",
            {
              ascending: true
            }
          ),

        supabaseClient 
          .from("weekly_goals")
          .select("*")
          .order(
            "created_at",
            {
              ascending: true
            }
          ),

        supabaseClient 
          .from("monthly_goals")
          .select("*")
          .order(
            "created_at",
            {
              ascending: true
            }
          )

      ]);


    if (
      taskResult.error
    ) {
      console.error(
        taskResult.error
      );
    }


    if (
      dailyResult.error
    ) {
      console.error(
        dailyResult.error
      );
    }


    if (
      weeklyResult.error
    ) {
      console.error(
        weeklyResult.error
      );
    }


    if (
      monthlyResult.error
    ) {
      console.error(
        monthlyResult.error
      );
    }


    tasks =
      taskResult.data || [];


    dailyGoals =
      dailyResult.data || [];


    weeklyGoals =
      weeklyResult.data || [];


    monthlyGoals =
      monthlyResult.data || [];


    renderAll();

  } catch (error) {

    console.error(error);

    alert(
      "Could not load your data."
    );

  }

}


/* =========================
   NAVIGATION
========================= */

function showSection(
  id,
  button
) {

  document
    .querySelectorAll(".section")
    .forEach(section => {

      section
        .classList
        .remove("active");

    });


  document
    .querySelectorAll(".nav-btn")
    .forEach(btn => {

      btn
        .classList
        .remove("active");

    });


  document
    .getElementById(id)
    .classList
    .add("active");


  button
    .classList
    .add("active");

}


/* =========================
   HELPERS
========================= */

function todayDate() {

  return new Date()
    .toISOString()
    .split("T")[0];

}


function setDefaultDates() {

  const today =
    todayDate();


  const taskDate =
    document.getElementById(
      "taskDate"
    );


  const dailyDate =
    document.getElementById(
      "dailyDate"
    );


  if (taskDate) {

    taskDate.value =
      today;

  }


  if (dailyDate) {

    dailyDate.value =
      today;

  }

}


function escapeHTML(text) {

  return String(
    text || ""
  )
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    );

}


function clearAllData() {

  tasks = [];

  dailyGoals = [];

  weeklyGoals = [];

  monthlyGoals = [];

}


/* =========================
   STUDY TASKS
========================= */

async function addTask() {

  if (!currentUser) return;


  const date =
    document
      .getElementById("taskDate")
      .value;


  const subject =
    document
      .getElementById("taskSubject")
      .value;


  const title =
    document
      .getElementById("taskTitle")
      .value
      .trim();


  const priority =
    document
      .getElementById("taskPriority")
      .value;


  const target =
    Number(
      document
        .getElementById("taskTarget")
        .value
    );


  const notes =
    document
      .getElementById("taskNotes")
      .value
      .trim();


  if (
    !date ||
    !title ||
    !target
  ) {

    alert(
      "Please enter Date, Topic and Target."
    );

    return;

  }


  const {
    data,
    error
  } =
    await supabaseClient 
      .from("study_tasks")
      .insert({

        user_id:
          currentUser.id,

        date,

        subject,

        title,

        priority,

        target,

        completed: 0,

        status:
          "Pending",

        notes

      })
      .select()
      .single();


  if (error) {

    console.error(error);

    alert(
      error.message
    );

    return;

  }


  tasks.push(data);


  document
    .getElementById("taskTitle")
    .value = "";


  document
    .getElementById("taskTarget")
    .value = "";


  document
    .getElementById("taskNotes")
    .value = "";


  renderAll();

}


async function completeTask(id) {

  const {
    error
  } =
    await supabaseClient 
      .from("study_tasks")
      .update({

        status:
          "Done",

        completed:
          getTaskById(id).target

      })
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


async function carryForward(id) {

  const task =
    getTaskById(id);


  if (!task) return;


  const nextDate =
    new Date(
      task.date +
      "T00:00:00"
    );


  nextDate.setDate(
    nextDate.getDate() + 1
  );


  const newDate =
    nextDate
      .toISOString()
      .split("T")[0];


  const {
    error
  } =
    await supabaseClient 
      .from("study_tasks")
      .update({

        date:
          newDate,

        status:
          "Carry Forward"

      })
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


async function deleteTask(id) {

  if (
    !confirm(
      "Delete this task?"
    )
  ) return;


  const {
    error
  } =
    await supabaseClient 
      .from("study_tasks")
      .delete()
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


function getTaskById(id) {

  return tasks.find(
    task =>
      Number(task.id) ===
      Number(id)
  );

}


function getTaskStatus(task) {

  if (
    task.status === "Done"
  ) {

    return "done";

  }


  if (
    task.date < todayDate()
  ) {

    return "overdue";

  }


  return "pending";

}


function renderTasks() {

  const list =
    document.getElementById(
      "taskList"
    );


  if (
    tasks.length === 0
  ) {

    list.innerHTML =
      `<div class="empty">
        No study tasks yet.
        Add your first task above.
      </div>`;

    return;

  }


  const sorted =
    [...tasks].sort(
      (a, b) => {

        if (
          a.status === "Done" &&
          b.status !== "Done"
        ) return 1;


        if (
          a.status !== "Done" &&
          b.status === "Done"
        ) return -1;


        return new Date(a.date) -
          new Date(b.date);

      }
    );


  list.innerHTML =
    sorted.map(task => {

      const status =
        getTaskStatus(task);


      let badge =
        `<span class="badge badge-pending">
          PENDING
        </span>`;


      if (
        status === "done"
      ) {

        badge =
          `<span class="badge badge-done">
            DONE
          </span>`;

      }


      if (
        status === "overdue"
      ) {

        badge =
          `<span class="badge badge-overdue">
            OVERDUE
          </span>`;

      }


      return `

        <div
          class="task
          ${status === "done" ? "completed" : ""}
          ${status === "overdue" ? "overdue" : ""}"
        >

          <div class="task-top">

            <div>

              <h4>
                ${escapeHTML(task.title)}
              </h4>

              <p>
                <strong>Subject:</strong>
                ${escapeHTML(task.subject)}
              </p>

              <p>
                <strong>Date:</strong>
                ${task.date}
              </p>

              <p>
                <strong>Priority:</strong>
                ${escapeHTML(task.priority)}
              </p>

              <p>
                <strong>Progress:</strong>
                ${task.completed}
                /
                ${task.target}
              </p>

              ${
                task.notes
                  ? `
                  <p>
                    <strong>Notes:</strong>
                    ${escapeHTML(task.notes)}
                  </p>
                `
                  : ""
              }

            </div>

            <div>
              ${badge}
            </div>

          </div>


          <div class="task-actions">

            ${
              task.status !== "Done"
                ? `

                <button
                  class="small-btn btn-success"
                  onclick="completeTask(${task.id})"
                >
                  ✓ Complete
                </button>


                <button
                  class="small-btn btn-warning"
                  onclick="carryForward(${task.id})"
                >
                  → Carry Forward
                </button>

              `
                : ""
            }


            <button
              class="small-btn btn-danger"
              onclick="deleteTask(${task.id})"
            >
              Delete
            </button>

          </div>

        </div>

      `;

    }).join("");

}


/* =========================
   DAILY GOALS
========================= */

async function addDailyGoal() {

  if (!currentUser) return;


  const date =
    document
      .getElementById("dailyDate")
      .value;


  const subject =
    document
      .getElementById("dailySubject")
      .value;


  const goal =
    document
      .getElementById("dailyGoal")
      .value
      .trim();


  const hours =
    Number(
      document
        .getElementById("dailyHours")
        .value
    );


  if (
    !date ||
    !goal ||
    !hours
  ) {

    alert(
      "Please complete all daily goal fields."
    );

    return;

  }


  const {
    data,
    error
  } =
    await supabaseClient 
      .from("daily_goals")
      .insert({

        user_id:
          currentUser.id,

        date,

        subject,

        goal,

        hours,

        done:
          false

      })
      .select()
      .single();


  if (error) {

    alert(
      error.message
    );

    return;

  }


  dailyGoals.push(data);


  document
    .getElementById("dailyGoal")
    .value = "";


  document
    .getElementById("dailyHours")
    .value = "";


  renderAll();

}


async function toggleDailyGoal(id) {

  const goal =
    dailyGoals.find(
      item =>
        Number(item.id) ===
        Number(id)
    );


  if (!goal) return;


  const {
    error
  } =
    await supabaseClient 
      .from("daily_goals")
      .update({

        done:
          !goal.done

      })
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


async function carryDailyGoal(id) {

  const goal =
    dailyGoals.find(
      item =>
        Number(item.id) ===
        Number(id)
    );


  if (!goal) return;


  const nextDate =
    new Date(
      goal.date +
      "T00:00:00"
    );


  nextDate.setDate(
    nextDate.getDate() + 1
  );


  const {
    error
  } =
    await supabaseClient 
      .from("daily_goals")
      .update({

        date:
          nextDate
            .toISOString()
            .split("T")[0],

        done:
          false

      })
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


async function deleteDailyGoal(id) {

  const {
    error
  } =
    await supabaseClient 
      .from("daily_goals")
      .delete()
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


function renderDailyGoals() {

  const list =
    document.getElementById(
      "dailyGoalList"
    );


  if (
    dailyGoals.length === 0
  ) {

    list.innerHTML =
      `<div class="empty">
        No daily goals yet.
      </div>`;

    return;

  }


  const sorted =
    [...dailyGoals].sort(
      (a, b) =>
        new Date(a.date) -
        new Date(b.date)
    );


  list.innerHTML =
    sorted.map(goal => `

      <div
        class="task
        ${goal.done ? "completed" : ""}"
      >

        <div class="task-top">

          <div>

            <h4>
              ${escapeHTML(goal.goal)}
            </h4>

            <p>
              ${escapeHTML(goal.subject)}
            </p>

            <p>
              Date:
              ${goal.date}
            </p>

            <p>
              Study Time:
              ${goal.hours}
              hour(s)
            </p>

          </div>


          <span
            class="badge
            ${
              goal.done
                ? "badge-done"
                : "badge-pending"
            }"
          >

            ${
              goal.done
                ? "DONE"
                : "PENDING"
            }

          </span>

        </div>


        <div class="task-actions">

          <button
            class="small-btn btn-success"
            onclick="toggleDailyGoal(${goal.id})"
          >
            ${
              goal.done
                ? "Undo"
                : "✓ Complete"
            }
          </button>


          ${
            !goal.done
              ? `

              <button
                class="small-btn btn-warning"
                onclick="carryDailyGoal(${goal.id})"
              >
                → Next Day
              </button>

            `
              : ""
          }


          <button
            class="small-btn btn-danger"
            onclick="deleteDailyGoal(${goal.id})"
          >
            Delete
          </button>

        </div>

      </div>

    `).join("");

}


/* =========================
   WEEKLY GOALS
========================= */

async function addWeeklyGoal() {

  const week =
    document
      .getElementById("weekName")
      .value
      .trim();


  const goal =
    document
      .getElementById("weekGoal")
      .value
      .trim();


  const target =
    Number(
      document
        .getElementById("weekTarget")
        .value
    );


  if (
    !week ||
    !goal ||
    !target
  ) {

    alert(
      "Please complete all weekly goal fields."
    );

    return;

  }


  const {
    data,
    error
  } =
    await supabaseClient 
      .from("weekly_goals")
      .insert({

        user_id:
          currentUser.id,

        week,

        goal,

        target,

        completed:
          0

      })
      .select()
      .single();


  if (error) {

    alert(
      error.message
    );

    return;

  }


  weeklyGoals.push(data);


  document
    .getElementById("weekName")
    .value = "";


  document
    .getElementById("weekGoal")
    .value = "";


  document
    .getElementById("weekTarget")
    .value = "";


  renderAll();

}


async function updateWeeklyProgress(id) {

  const value =
    prompt(
      "Enter completed amount:"
    );


  if (
    value === null
  ) return;


  const completed =
    Math.max(
      0,
      Number(value) || 0
    );


  const {
    error
  } =
    await supabaseClient 
      .from("weekly_goals")
      .update({

        completed

      })
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


async function deleteWeeklyGoal(id) {

  const {
    error
  } =
    await supabaseClient 
      .from("weekly_goals")
      .delete()
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


function renderWeeklyGoals() {

  const list =
    document.getElementById(
      "weeklyList"
    );


  if (
    weeklyGoals.length === 0
  ) {

    list.innerHTML =
      `<div class="empty">
        No weekly goals yet.
      </div>`;

    return;

  }


  list.innerHTML =
    weeklyGoals.map(goal => {

      const percent =
        Math.min(
          Math.round(
            (
              goal.completed /
              goal.target
            ) * 100
          ),
          100
        );


      return `

        <div class="goal-row">

          <strong>
            ${escapeHTML(goal.week)}
          </strong>


          <div>

            <strong>
              ${escapeHTML(goal.goal)}
            </strong>


            <div class="goal-progress">

              <div
                style="width:${percent}%"
              ></div>

            </div>

          </div>


          <span>
            ${goal.completed}
            /
            ${goal.target}
          </span>


          <strong>
            ${percent}%
          </strong>


          <div>

            <button
              class="small-btn btn-primary"
              onclick="updateWeeklyProgress(${goal.id})"
            >
              Update
            </button>


            <button
              class="small-btn btn-danger"
              onclick="deleteWeeklyGoal(${goal.id})"
            >
              Delete
            </button>

          </div>

        </div>

      `;

    }).join("");

}


/* =========================
   MONTHLY GOALS
========================= */

async function addMonthlyGoal() {

  const month =
    document
      .getElementById("monthName")
      .value;


  const goal =
    document
      .getElementById("monthGoal")
      .value
      .trim();


  const target =
    Number(
      document
        .getElementById("monthTarget")
        .value
    );


  if (
    !goal ||
    !target
  ) {

    alert(
      "Please enter your monthly goal and target."
    );

    return;

  }


  const {
    data,
    error
  } =
    await supabaseClient 
      .from("monthly_goals")
      .insert({

        user_id:
          currentUser.id,

        month,

        goal,

        target,

        completed:
          0

      })
      .select()
      .single();


  if (error) {

    alert(
      error.message
    );

    return;

  }


  monthlyGoals.push(data);


  document
    .getElementById("monthGoal")
    .value = "";


  document
    .getElementById("monthTarget")
    .value = "";


  renderAll();

}


async function updateMonthlyProgress(id) {

  const value =
    prompt(
      "Enter completed amount:"
    );


  if (
    value === null
  ) return;


  const completed =
    Math.max(
      0,
      Number(value) || 0
    );


  const {
    error
  } =
    await supabaseClient 
      .from("monthly_goals")
      .update({

        completed

      })
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


async function deleteMonthlyGoal(id) {

  const {
    error
  } =
    await supabaseClient 
      .from("monthly_goals")
      .delete()
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      error.message
    );

    return;

  }


  await loadAllData();

}


function renderMonthlyGoals() {

  const list =
    document.getElementById(
      "monthlyList"
    );


  if (
    monthlyGoals.length === 0
  ) {

    list.innerHTML =
      `<div class="empty">
        No monthly goals yet.
      </div>`;

    return;

  }


  list.innerHTML =
    monthlyGoals.map(goal => {

      const percent =
        Math.min(
          Math.round(
            (
              goal.completed /
              goal.target
            ) * 100
          ),
          100
        );


      return `

        <div class="goal-row">

          <strong>
            ${escapeHTML(goal.month)}
          </strong>


          <div>

            <strong>
              ${escapeHTML(goal.goal)}
            </strong>


            <div class="goal-progress">

              <div
                style="width:${percent}%"
              ></div>

            </div>

          </div>


          <span>
            ${goal.completed}
            /
            ${goal.target}
          </span>


          <strong>
            ${percent}%
          </strong>


          <div>

            <button
              class="small-btn btn-primary"
              onclick="updateMonthlyProgress(${goal.id})"
            >
              Update
            </button>


            <button
              class="small-btn btn-danger"
              onclick="deleteMonthlyGoal(${goal.id})"
            >
              Delete
            </button>

          </div>

        </div>

      `;

    }).join("");

}


/* =========================
   DASHBOARD
========================= */

function updateDashboard() {

  const total =
    tasks.length;


  const completed =
    tasks.filter(
      task =>
        task.status === "Done"
    ).length;


  const carry =
    tasks.filter(
      task =>
        task.status !== "Done" &&
        task.date < todayDate()
    ).length;


  const pending =
    total - completed;


  const percentage =
    total
      ? Math.round(
          (
            completed /
            total
          ) * 100
        )
      : 0;


  document
    .getElementById("totalTasks")
    .textContent =
      total;


  document
    .getElementById("completedTasks")
    .textContent =
      completed;


  document
    .getElementById("pendingTasks")
    .textContent =
      pending;


  document
    .getElementById("carryTasks")
    .textContent =
      carry;


  document
    .getElementById("overallProgress")
    .style.width =
      percentage + "%";


  document
    .getElementById("progressText")
    .textContent =
      percentage +
      "% Completed";


  const deadline =
    new Date(
      "2026-12-31T23:59:59"
    );


  const today =
    new Date();


  const difference =
    Math.ceil(
      (
        deadline - today
      ) /
      (
        1000 *
        60 *
        60 *
        24
      )
    );


  document
    .getElementById("daysRemaining")
    .textContent =
      Math.max(
        0,
        difference
      );


  renderTodayTasks();

}


/* =========================
   TODAY'S TASKS
========================= */

function renderTodayTasks() {

  const container =
    document.getElementById(
      "todayTasks"
    );


  const today =
    tasks.filter(
      task =>
        task.date === todayDate() &&
        task.status !== "Done"
    );


  if (
    today.length === 0
  ) {

    container.innerHTML =
      `<div class="empty">
        No pending tasks for today.
        Add a task or review your carry-forward work.
      </div>`;

    return;

  }


  container.innerHTML =
    today.map(task => `

      <div class="task">

        <h4>
          ${escapeHTML(task.title)}
        </h4>


        <p>
          ${escapeHTML(task.subject)}
          •
          Target:
          ${task.target}
        </p>


        <div class="task-actions">

          <button
            class="small-btn btn-success"
            onclick="completeTask(${task.id})"
          >
            ✓ Complete
          </button>


          <button
            class="small-btn btn-warning"
            onclick="carryForward(${task.id})"
          >
            → Carry Forward
          </button>

        </div>

      </div>

    `).join("");

}


/* =========================
   RENDER EVERYTHING
========================= */

function renderAll() {

  renderTasks();

  renderDailyGoals();

  renderWeeklyGoals();

  renderMonthlyGoals();

  updateDashboard();

}