
"use strict";
var $ = function(s){ return document.querySelector(s); };
var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function inr(n){ return "₹" + Math.abs(Math.round(n)).toLocaleString("en-IN"); }

/* ================= TABS ================= */
function openTab(name, scroll){
  $$(".tabs button").forEach(function(b){
    var on = b.getAttribute("data-tab") === name;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
  });
  $$(".panel").forEach(function(p){ p.classList.toggle("active", p.id === "panel-" + name); });
  if (scroll) $(".tabs").scrollIntoView({behavior:"smooth", block:"start"});
}
$$(".tabs button").forEach(function(b){
  b.addEventListener("click", function(){ openTab(b.getAttribute("data-tab"), false); });
});
$$(".shot").forEach(function(s){
  s.addEventListener("click", function(){ openTab(s.getAttribute("data-open"), true); });
});

/* ================= EXPENSE ================= */
var CATS = {
  Salary:      {color:"#34d399", letter:"S"},
  Freelance:   {color:"#2dd4bf", letter:"F"},
  Housing:     {color:"#8b7cf6", letter:"H"},
  Groceries:   {color:"#f5b544", letter:"G"},
  Food:        {color:"#fb923c", letter:"F"},
  Shopping:    {color:"#fb7185", letter:"S"},
  Bills:       {color:"#38bdf8", letter:"B"},
  Transport:   {color:"#a3e635", letter:"T"},
  Entertainment:{color:"#e879f9", letter:"E"},
  Other:       {color:"#93a7c4", letter:"O"}
};
var EXP_CATS = ["Housing","Groceries","Food","Shopping","Bills","Transport","Entertainment","Other"];
var INC_CATS = ["Salary","Freelance","Other"];

var txs = [
  {id:1, desc:"Monthly salary",        amount:25000, type:"income",  cat:"Salary",       date:"1 Dec 2026"},
  {id:2, desc:"Freelance web project", amount:8500,  type:"income",  cat:"Freelance",    date:"5 Dec 2026"},
  {id:3, desc:"House rent",            amount:10000, type:"expense", cat:"Housing",      date:"2 Dec 2026"},
  {id:4, desc:"Groceries — DMart",     amount:3240,  type:"expense", cat:"Groceries",    date:"8 Dec 2026"},
  {id:5, desc:"Shopping — shoes",      amount:2400,  type:"expense", cat:"Shopping",     date:"12 Dec 2026"},
  {id:6, desc:"Food & canteen",        amount:1860,  type:"expense", cat:"Food",         date:"15 Dec 2026"},
  {id:7, desc:"Electricity + Wi-Fi",   amount:1600,  type:"expense", cat:"Bills",        date:"18 Dec 2026"},
  {id:8, desc:"Metro & fuel",          amount:1250,  type:"expense", cat:"Transport",    date:"20 Dec 2026"},
  {id:9, desc:"Movie + snacks",        amount:700,   type:"expense", cat:"Entertainment",date:"21 Dec 2026"}
];
var nextId = 10, txFilter = "all", addType = "expense";

function renderExpense(){
  var income = 0, expense = 0, byCat = {};
  txs.forEach(function(t){
    if (t.type === "income") income += t.amount;
    else { expense += t.amount; byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; }
  });
  var balance = income - expense;
  $("#statBalance").textContent = (balance < 0 ? "−" : "") + inr(balance);
  $("#statIncome").textContent = inr(income);
  $("#statExpense").textContent = inr(expense);
  $("#donutTotal").textContent = inr(expense);
  var pct = income > 0 ? Math.round(balance / income * 100) : 0;
  $("#statSavings").innerHTML = balance >= 0
    ? 'Saving <span class="up">' + pct + '%</span> of income this month'
    : 'Overspent by <span class="down">' + inr(balance) + '</span> this month';

  /* donut */
  var cats = Object.keys(byCat).sort(function(a,b){ return byCat[b] - byCat[a]; });
  var R = 62, C = 2 * Math.PI * R, offset = 0, svg = "";
  svg += '<circle cx="74" cy="74" r="' + R + '" fill="none" stroke="#16263f" stroke-width="17"/>';
  cats.forEach(function(c){
    var frac = expense > 0 ? byCat[c] / expense : 0;
    var len = Math.max(frac * C - 2.5, 0);
    svg += '<circle cx="74" cy="74" r="' + R + '" fill="none" stroke="' + CATS[c].color +
      '" stroke-width="17" stroke-dasharray="' + len + ' ' + (C - len) +
      '" stroke-dashoffset="' + (-offset) + '"/>';
    offset += frac * C;
  });
  $("#donutSvg").innerHTML = svg;
  $("#legend").innerHTML = cats.length ? cats.map(function(c){
    var p = expense > 0 ? Math.round(byCat[c] / expense * 100) : 0;
    return '<div><i style="background:' + CATS[c].color + '"></i>' + esc(c) +
      '<b>' + inr(byCat[c]) + '</b><span>' + p + '%</span></div>';
  }).join("") : '<div style="color:var(--faint)">No expenses yet</div>';

  /* list */
  var shown = txs.filter(function(t){ return txFilter === "all" || t.type === txFilter; });
  $("#txList").innerHTML = shown.length ? shown.map(function(t){
    var meta = CATS[t.cat] || CATS.Other;
    return '<div class="tx-row">' +
      '<div class="tx-ic" style="background:' + meta.color + '26;color:' + meta.color + '">' + meta.letter + '</div>' +
      '<div><div class="tx-name">' + esc(t.desc) + '</div>' +
      '<div class="tx-meta">' + esc(t.cat) + ' · ' + esc(t.date) + '</div></div>' +
      '<div class="tx-amt ' + (t.type === "income" ? "inc" : "exp") + '">' +
        (t.type === "income" ? "+" : "−") + inr(t.amount) + '</div>' +
      '<button class="tx-del" data-del="' + t.id + '" aria-label="Delete ' + esc(t.desc) + '">✕</button></div>';
  }).join("") : '<div class="empty">No transactions here yet — add one above.</div>';

  $$("#txList [data-del]").forEach(function(b){
    b.addEventListener("click", function(){
      var id = +b.getAttribute("data-del");
      txs = txs.filter(function(t){ return t.id !== id; });
      renderExpense();
    });
  });
}
function fillCats(){
  var list = addType === "expense" ? EXP_CATS : INC_CATS;
  $("#txCat").innerHTML = list.map(function(c){ return "<option>" + c + "</option>"; }).join("");
}
function setAddType(t){
  addType = t;
  $("#typeExp").className = t === "expense" ? "on-exp" : "";
  $("#typeInc").className = t === "income" ? "on-inc" : "";
  fillCats();
}
$("#typeExp").addEventListener("click", function(){ setAddType("expense"); });
$("#typeInc").addEventListener("click", function(){ setAddType("income"); });
$("#addForm").addEventListener("submit", function(e){
  e.preventDefault();
  var desc = $("#txDesc").value.trim();
  var amount = parseFloat($("#txAmount").value);
  if (!desc || !(amount > 0)) return;
  var now = new Date();
  var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  txs.unshift({id: nextId++, desc: desc, amount: amount, type: addType, cat: $("#txCat").value,
    date: now.getDate() + " " + months[now.getMonth()] + " " + now.getFullYear()});
  $("#txDesc").value = ""; $("#txAmount").value = "";
  renderExpense();
});
function setFilter(f){
  txFilter = f;
  $$(".filter-chips button").forEach(function(b){
    b.classList.toggle("active", b.getAttribute("data-filter") === f);
  });
  $$(".nav-item").forEach(function(b){
    b.classList.toggle("active", b.getAttribute("data-nav") === f);
  });
  renderExpense();
}
$$(".filter-chips button").forEach(function(b){
  b.addEventListener("click", function(){ setFilter(b.getAttribute("data-filter")); });
});
$$(".nav-item").forEach(function(b){
  b.addEventListener("click", function(){
    var nav = b.getAttribute("data-nav");
    if (nav === "categories"){
      $$(".nav-item").forEach(function(x){ x.classList.toggle("active", x === b); });
      $("#catCard").scrollIntoView({behavior:"smooth", block:"center"});
    } else setFilter(nav);
  });
});
$("#focusAdd").addEventListener("click", function(){
  $("#txDesc").scrollIntoView({behavior:"smooth", block:"center"});
  setTimeout(function(){ $("#txDesc").focus({preventScroll:true}); }, 450);
});

/* auth */
var authMode = "login";
$("#logoutBtn").addEventListener("click", function(){
  $("#expDash").style.display = "none";
  $("#authWrap").classList.add("show");
});
$("#authSwitch").addEventListener("click", function(){
  authMode = authMode === "login" ? "register" : "login";
  var reg = authMode === "register";
  $("#authTitle").textContent = reg ? "Create your account" : "Welcome back";
  $("#authSub").textContent = reg
    ? "Register to start tracking. Demo mode — any details work, nothing is sent anywhere."
    : "Log in to your expense dashboard. Demo mode — any email and password will work, nothing is sent anywhere.";
  $("#nameField").style.display = reg ? "flex" : "none";
  $("#authSubmit").textContent = reg ? "Create account" : "Log in";
  $("#authSwitchText").textContent = reg ? "Already have an account?" : "New here?";
  $("#authSwitch").textContent = reg ? "Log in" : "Create an account";
  $("#authErr").textContent = "";
});
$("#authForm").addEventListener("submit", function(e){
  e.preventDefault();
  var email = $("#authEmail").value.trim();
  var pass = $("#authPass").value;
  if (email.indexOf("@") < 1 || pass.length < 4){
    $("#authErr").textContent = "Enter a valid email and a password of at least 4 characters.";
    return;
  }
  var name = authMode === "register" && $("#authName").value.trim()
    ? $("#authName").value.trim()
    : (email === "demo@tirth.dev" ? "Tirth Darji" : email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, function(c){ return c.toUpperCase(); }));
  $("#userName").textContent = name;
  $("#userEmail").textContent = email;
  $("#userAvatar").textContent = name.split(" ").map(function(w){ return w[0]; }).join("").slice(0,2).toUpperCase();
  $("#helloTitle").textContent = "Good evening, " + name.split(" ")[0];
  $("#authWrap").classList.remove("show");
  $("#expDash").style.display = "";
  renderExpense();
});
fillCats(); renderExpense();

/* ================= NOTES ================= */
var NOTE_COLORS = ["#fde68a","#a7f3d0","#bfdbfe","#fbcfe8","#ddd6fe","#fed7aa","#99f6e4","#fecaca"];
var notes = [
  {id:1, title:"DSA revision plan", body:"Arrays → Strings → Linked List → Trees → DP.\nRevise Two Sum + Kadane patterns before placements.", color:"#fde68a", pinned:true, date:"Pinned · 22 Dec"},
  {id:2, title:"Project ideas", body:"Attendance tracker for SSIT students.\nCGPA calculator with semester history.", color:"#a7f3d0", pinned:false, date:"21 Dec"},
  {id:3, title:"SSIT timetable", body:"Mon: DBMS, OS lab\nTue: DSA, Maths\nWed: Web dev project review", color:"#bfdbfe", pinned:false, date:"20 Dec"},
  {id:4, title:"Placement prep", body:"Resume ✓\nGitHub profile ✓\nMock aptitude test — Sunday", color:"#fbcfe8", pinned:false, date:"19 Dec"},
  {id:5, title:"Android Compose tips", body:"remember + mutableStateOf for state.\nLazyColumn for lists, Room for offline data.", color:"#ddd6fe", pinned:false, date:"18 Dec"},
  {id:6, title:"Books to read", body:"Clean Code — Robert C. Martin\nDesigning Data-Intensive Applications", color:"#fed7aa", pinned:false, date:"16 Dec"}
];
var nextNoteId = 7, noteFilter = "all", editingId = null, editorColor = NOTE_COLORS[0], editorPinned = false;
var PIN_SVG = '<svg viewBox="0 0 24 24"><path d="M16 3a1 1 0 0 1 1 1v5.6l3.2 3.2a1 1 0 0 1-.7 1.7H13v6.5a1 1 0 0 1-2 0v-6.5H4.5a1 1 0 0 1-.7-1.7L7 9.6V4a1 1 0 0 1 1-1h8Z"/></svg>';

function renderNotes(){
  var q = $("#noteSearch").value.trim().toLowerCase();
  var shown = notes.filter(function(n){
    if (noteFilter === "pinned" && !n.pinned) return false;
    if (q && (n.title + " " + n.body).toLowerCase().indexOf(q) === -1) return false;
    return true;
  }).sort(function(a,b){ return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0); });
  $("#notesGrid").innerHTML = shown.length ? shown.map(function(n){
    return '<div class="note-card" role="button" tabindex="0" data-note="' + n.id + '" style="background:' + n.color + '" aria-label="Open note ' + esc(n.title) + '">' +
      '<button class="pin-btn' + (n.pinned ? " pinned" : "") + '" data-pin="' + n.id + '" aria-label="' + (n.pinned ? "Unpin" : "Pin") + ' note">' + PIN_SVG + '</button>' +
      '<h5>' + esc(n.title) + '</h5><p>' + esc(n.body) + '</p>' +
      '<div class="n-date">' + esc(n.date) + '</div></div>';
  }).join("") : '<div class="empty" style="grid-column:1/-1">No notes found.<br>Tap + to create one.</div>';

  $$("#notesGrid [data-note]").forEach(function(card){
    card.addEventListener("click", function(){ openEditor(+card.getAttribute("data-note")); });
    card.addEventListener("keydown", function(e){
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEditor(+card.getAttribute("data-note")); }
    });
  });
  $$("#notesGrid [data-pin]").forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      var n = notes.filter(function(x){ return x.id === +b.getAttribute("data-pin"); })[0];
      if (n){ n.pinned = !n.pinned; renderNotes(); }
    });
  });
}
$("#noteSearch").addEventListener("input", renderNotes);
$$(".m-chips button").forEach(function(b){
  b.addEventListener("click", function(){
    noteFilter = b.getAttribute("data-note-filter");
    $$(".m-chips button").forEach(function(x){ x.classList.toggle("active", x === b); });
    renderNotes();
  });
});
function renderSwatches(){
  var row = $("#colorRow");
  row.innerHTML = "<span>Color</span>" + NOTE_COLORS.map(function(c){
    return '<button type="button" class="swatch' + (c === editorColor ? " sel" : "") +
      '" data-color="' + c + '" style="background:' + c + '" aria-label="Note color ' + c + '"></button>';
  }).join("");
  $$("#colorRow .swatch").forEach(function(s){
    s.addEventListener("click", function(){ editorColor = s.getAttribute("data-color"); renderSwatches(); });
  });
}
function openEditor(id){
  editingId = id;
  var n = id ? notes.filter(function(x){ return x.id === id; })[0] : null;
  $("#editorLabel").textContent = n ? "Edit note" : "New note";
  $("#editorTitle").value = n ? n.title : "";
  $("#editorBody").value = n ? n.body : "";
  editorColor = n ? n.color : NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
  editorPinned = n ? n.pinned : false;
  $("#editorPin").style.background = editorPinned ? "#c9bfff" : "";
  $("#editorPin").style.color = editorPinned ? "#2a1e6e" : "";
  $("#editorDelete").style.display = n ? "" : "none";
  renderSwatches();
  $("#editor").classList.add("show");
  if (!n) setTimeout(function(){ $("#editorTitle").focus(); }, 120);
}
function closeEditor(){ $("#editor").classList.remove("show"); editingId = null; }
$("#fab").addEventListener("click", function(){ openEditor(null); });
$("#editorBack").addEventListener("click", closeEditor);
$("#editorPin").addEventListener("click", function(){
  editorPinned = !editorPinned;
  this.style.background = editorPinned ? "#c9bfff" : "";
  this.style.color = editorPinned ? "#2a1e6e" : "";
});
$("#editorSave").addEventListener("click", function(){
  var title = $("#editorTitle").value.trim() || "Untitled note";
  var body = $("#editorBody").value.trim();
  if (editingId){
    var n = notes.filter(function(x){ return x.id === editingId; })[0];
    if (n){ n.title = title; n.body = body; n.color = editorColor; n.pinned = editorPinned; n.date = "Edited just now"; }
  } else {
    notes.unshift({id: nextNoteId++, title: title, body: body, color: editorColor, pinned: editorPinned, date: "Just now"});
  }
  closeEditor(); renderNotes();
});
$("#editorDelete").addEventListener("click", function(){
  notes = notes.filter(function(x){ return x.id !== editingId; });
  closeEditor(); renderNotes();
});
renderNotes();

/* ================= DSA ================= */
var TOPICS = [
  {name:"All topics", icon:"∑", color:"#2dd4bf"},
  {name:"Arrays", icon:"[]", color:"#38bdf8"},
  {name:"Strings", icon:"Aa", color:"#f5b544"},
  {name:"Linked List", icon:"→", color:"#8b7cf6"},
  {name:"Trees", icon:"⑂", color:"#34d399"},
  {name:"DP", icon:"ƒx", color:"#fb7185"}
];
var PROBLEMS = [
{title:"Two Sum", topic:"Arrays", diff:"Easy", pattern:"HashMap pattern", file:"arrays/TwoSum.java", time:"O(n)", space:"O(n)",
 approach:"Store each value and its index in a HashMap as you scan. For every number, check whether its complement (target − num) was already seen — if yes, you have the pair. One pass, no nested loops.",
 code:"public int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n        int complement = target - nums[i];\n        if (seen.containsKey(complement)) {\n            return new int[] { seen.get(complement), i };\n        }\n        seen.put(nums[i], i);\n    }\n    return new int[] {};\n}"},
{title:"Maximum Subarray (Kadane)", topic:"Arrays", diff:"Medium", pattern:"Kadane's algorithm", file:"arrays/MaxSubarray.java", time:"O(n)", space:"O(1)",
 approach:"Track the best subarray ending at the current index. Either extend the previous subarray or restart from here — whichever is larger. The answer is the maximum seen along the way.",
 code:"public int maxSubArray(int[] nums) {\n    int current = nums[0];\n    int best = nums[0];\n    for (int i = 1; i < nums.length; i++) {\n        current = Math.max(nums[i], current + nums[i]);\n        best = Math.max(best, current);\n    }\n    return best;\n}"},
{title:"Move Zeroes", topic:"Arrays", diff:"Easy", pattern:"Two pointers", file:"arrays/MoveZeroes.java", time:"O(n)", space:"O(1)",
 approach:"One pointer writes non-zero values to the front in order; afterwards fill the remaining tail with zeroes. Relative order of non-zero elements is preserved, in place.",
 code:"public void moveZeroes(int[] nums) {\n    int write = 0;\n    for (int read = 0; read < nums.length; read++) {\n        if (nums[read] != 0) {\n            nums[write++] = nums[read];\n        }\n    }\n    while (write < nums.length) {\n        nums[write++] = 0;\n    }\n}"},
{title:"Valid Anagram", topic:"Strings", diff:"Easy", pattern:"Frequency counting", file:"strings/ValidAnagram.java", time:"O(n)", space:"O(1)",
 approach:"Count letter frequencies of the first string in a 26-slot array, subtract for the second. If every count returns to zero, the strings are anagrams.",
 code:"public boolean isAnagram(String s, String t) {\n    if (s.length() != t.length()) return false;\n    int[] count = new int[26];\n    for (int i = 0; i < s.length(); i++) {\n        count[s.charAt(i) - 'a']++;\n        count[t.charAt(i) - 'a']--;\n    }\n    for (int c : count) {\n        if (c != 0) return false;\n    }\n    return true;\n}"},
{title:"Reverse Words in a String", topic:"Strings", diff:"Medium", pattern:"Split & reverse", file:"strings/ReverseWords.java", time:"O(n)", space:"O(n)",
 approach:"Trim and split on runs of whitespace to get clean words, then join them back in reverse order with single spaces.",
 code:"public String reverseWords(String s) {\n    String[] words = s.trim().split(\"\\\\s+\");\n    StringBuilder sb = new StringBuilder();\n    for (int i = words.length - 1; i >= 0; i--) {\n        sb.append(words[i]);\n        if (i > 0) sb.append(\" \");\n    }\n    return sb.toString();\n}"},
{title:"Reverse Linked List", topic:"Linked List", diff:"Easy", pattern:"Iterative pointer flip", file:"linkedlist/ReverseList.java", time:"O(n)", space:"O(1)",
 approach:"Walk the list once, flipping each node's next pointer to the previous node. Keep prev, curr and next so nothing is lost during the flip.",
 code:"public ListNode reverseList(ListNode head) {\n    ListNode prev = null;\n    ListNode curr = head;\n    while (curr != null) {\n        ListNode next = curr.next;\n        curr.next = prev;\n        prev = curr;\n        curr = next;\n    }\n    return prev;\n}"},
{title:"Linked List Cycle", topic:"Linked List", diff:"Easy", pattern:"Floyd's tortoise & hare", file:"linkedlist/HasCycle.java", time:"O(n)", space:"O(1)",
 approach:"Move one pointer one step and another two steps at a time. If there is a cycle, the fast pointer eventually laps the slow one; if it reaches null, there is none.",
 code:"public boolean hasCycle(ListNode head) {\n    ListNode slow = head;\n    ListNode fast = head;\n    while (fast != null && fast.next != null) {\n        slow = slow.next;\n        fast = fast.next.next;\n        if (slow == fast) return true;\n    }\n    return false;\n}"},
{title:"Maximum Depth of Binary Tree", topic:"Trees", diff:"Easy", pattern:"DFS recursion", file:"trees/MaxDepth.java", time:"O(n)", space:"O(h)",
 approach:"The depth of a tree is 1 plus the deeper of its two subtrees. Base case: an empty tree has depth 0. Recursion does the rest.",
 code:"public int maxDepth(TreeNode root) {\n    if (root == null) return 0;\n    int left = maxDepth(root.left);\n    int right = maxDepth(root.right);\n    return 1 + Math.max(left, right);\n}"},
{title:"Binary Tree Inorder Traversal", topic:"Trees", diff:"Easy", pattern:"DFS — left, root, right", file:"trees/InorderTraversal.java", time:"O(n)", space:"O(n)",
 approach:"Visit the left subtree, then the node, then the right subtree. On a binary search tree this yields values in sorted order.",
 code:"public List<Integer> inorderTraversal(TreeNode root) {\n    List<Integer> result = new ArrayList<>();\n    inorder(root, result);\n    return result;\n}\n\nprivate void inorder(TreeNode node, List<Integer> out) {\n    if (node == null) return;\n    inorder(node.left, out);\n    out.add(node.val);\n    inorder(node.right, out);\n}"},
{title:"Climbing Stairs", topic:"DP", diff:"Easy", pattern:"1D dynamic programming", file:"dp/ClimbingStairs.java", time:"O(n)", space:"O(1)",
 approach:"Ways to reach step n = ways to reach n−1 plus ways to reach n−2 (Fibonacci). Keep only the last two values instead of a full table.",
 code:"public int climbStairs(int n) {\n    if (n <= 2) return n;\n    int prev2 = 1; // ways to step 1\n    int prev1 = 2; // ways to step 2\n    for (int i = 3; i <= n; i++) {\n        int curr = prev1 + prev2;\n        prev2 = prev1;\n        prev1 = curr;\n    }\n    return prev1;\n}"},
{title:"House Robber", topic:"DP", diff:"Medium", pattern:"1D dynamic programming", file:"dp/HouseRobber.java", time:"O(n)", space:"O(1)",
 approach:"At each house choose: rob it (its value + best up to two houses ago) or skip it (best up to the previous house). Track the running optimum with two variables.",
 code:"public int rob(int[] nums) {\n    int prev2 = 0; // best up to i - 2\n    int prev1 = 0; // best up to i - 1\n    for (int money : nums) {\n        int curr = Math.max(prev1, prev2 + money);\n        prev2 = prev1;\n        prev1 = curr;\n    }\n    return prev1;\n}"}
];
var activeTopic = "All topics", activeProblem = PROBLEMS[0];

function highlight(line){
  var s = esc(line);
  return s.replace(/(\/\/.*$)|("(?:[^"]*)")|('(?:[^']*)')|\b(public|private|static|void|int|boolean|char|new|return|if|else|for|while|class|null|true|false)\b|\b(Map|HashMap|List|ArrayList|String|StringBuilder|ListNode|TreeNode|Integer|Math)\b|\b(\d+)\b/g,
    function(m, comment, str, chr, kw, ty, num){
      if (comment) return '<span class="cm">' + comment + '</span>';
      if (str || chr) return '<span class="str">' + (str || chr) + '</span>';
      if (kw) return '<span class="kw">' + kw + '</span>';
      if (ty) return '<span class="ty">' + ty + '</span>';
      if (num) return '<span class="num">' + num + '</span>';
      return m;
    });
}
function renderTopics(){
  $("#topicList").innerHTML = TOPICS.map(function(t){
    var count = t.name === "All topics" ? PROBLEMS.length
      : PROBLEMS.filter(function(p){ return p.topic === t.name; }).length;
    return '<button class="topic-btn' + (t.name === activeTopic ? " active" : "") + '" data-topic="' + esc(t.name) + '">' +
      '<span class="t-ic" style="background:' + t.color + '22;color:' + t.color + '">' + t.icon + '</span>' +
      esc(t.name) + '<span class="cnt">' + count + '</span></button>';
  }).join("");
  $$("#topicList [data-topic]").forEach(function(b){
    b.addEventListener("click", function(){
      activeTopic = b.getAttribute("data-topic");
      var first = PROBLEMS.filter(function(p){ return activeTopic === "All topics" || p.topic === activeTopic; })[0];
      if (first) activeProblem = first;
      renderTopics(); renderProblems(); renderProblem();
    });
  });
}
function renderProblems(){
  var list = PROBLEMS.filter(function(p){ return activeTopic === "All topics" || p.topic === activeTopic; });
  $("#probList").innerHTML = list.map(function(p){
    return '<button class="prob-btn' + (p === activeProblem ? " active" : "") + '" data-prob="' + esc(p.title) + '">' +
      '<span class="check">✓</span>' + esc(p.title) +
      '<span class="diff ' + p.diff.toLowerCase() + '">' + p.diff + '</span></button>';
  }).join("");
  $$("#probList [data-prob]").forEach(function(b){
    b.addEventListener("click", function(){
      activeProblem = PROBLEMS.filter(function(p){ return p.title === b.getAttribute("data-prob"); })[0];
      renderProblems(); renderProblem();
    });
  });
}
function renderProblem(){
  var p = activeProblem;
  $("#probTitle").textContent = p.title;
  $("#probMeta").textContent = p.topic + " · " + p.pattern;
  $("#probBadges").innerHTML =
    '<span class="badge ' + (p.diff === "Easy" ? "" : "a") + '">' + p.diff + '</span>' +
    '<span class="badge">Time ' + p.time + '</span>' +
    '<span class="badge v">Space ' + p.space + '</span>';
  $("#codeFile").textContent = p.file;
  $("#probApproach").textContent = p.approach;
  $("#codeBlock").innerHTML = p.code.split("\n").map(function(line, i){
    return '<div class="code-line"><span class="ln">' + (i + 1) + '</span><code>' + (highlight(line) || " ") + '</code></div>';
  }).join("");
  var btn = $("#copyCode"); btn.textContent = "Copy code";
}
$("#copyCode").addEventListener("click", function(){
  var btn = this;
  function done(){ btn.textContent = "Copied ✓"; setTimeout(function(){ btn.textContent = "Copy code"; }, 1600); }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(activeProblem.code).then(done, done);
  } else done();
});
renderTopics(); renderProblems(); renderProblem();

/* ---------- visualizer ---------- */
var VIZ = {
  twosum: {
    arr: [2, 7, 11, 15],
    steps: [
      {cur:-1, range:[], hit:[], info:"Find two numbers that add up to target = 9. Brute force checks every pair — O(n²). The HashMap way does it in one pass.", vars:[["target","9"],["map","{ }"]]},
      {cur:0, range:[], hit:[], info:"i = 0 → nums[0] = 2. Complement needed: 9 − 2 = 7. Is 7 in the map? No — store 2 → index 0 and move on.", vars:[["i","0"],["complement","7"],["map","{ 2 → 0 }"]]},
      {cur:1, range:[], hit:[0,1], info:"i = 1 → nums[1] = 7. Complement: 9 − 7 = 2. Yes — 2 is in the map at index 0. Pair found: return [0, 1].", vars:[["i","1"],["complement","2"],["answer","[0, 1] ✓"]]},
      {cur:-1, range:[], hit:[0,1], info:"Done in a single pass — O(n) time, O(n) space. We never even look at 11 and 15.", vars:[["time","O(n)"],["space","O(n)"]]}
    ]
  },
  kadane: {
    arr: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
    steps: [
      {cur:-1, range:[], hit:[], info:"Find the contiguous subarray with the largest sum. Kadane's idea: at each index, either extend the current subarray or restart here.", vars:[["current","—"],["best","—"]]},
      {cur:0, range:[0,0], hit:[], info:"Start: current = best = −2.", vars:[["current","−2"],["best","−2"]]},
      {cur:1, range:[1,1], hit:[], info:"1 is better alone than −2 + 1 = −1, so restart: current = 1. New best = 1.", vars:[["current","1"],["best","1"]]},
      {cur:2, range:[1,2], hit:[], info:"Extend: 1 + (−3) = −2. Best stays 1.", vars:[["current","−2"],["best","1"]]},
      {cur:3, range:[3,3], hit:[], info:"4 alone beats −2 + 4 = 2, so restart: current = 4. New best = 4.", vars:[["current","4"],["best","4"]]},
      {cur:4, range:[3,4], hit:[], info:"Extend: 4 + (−1) = 3. Still worth carrying — a dip, not a dead end.", vars:[["current","3"],["best","4"]]},
      {cur:5, range:[3,5], hit:[], info:"Extend: 3 + 2 = 5. New best = 5.", vars:[["current","5"],["best","5"]]},
      {cur:6, range:[3,6], hit:[3,4,5,6], info:"Extend: 5 + 1 = 6. New best = 6 — subarray [4, −1, 2, 1].", vars:[["current","6"],["best","6"]]},
      {cur:7, range:[3,7], hit:[], info:"Extend: 6 + (−5) = 1. Best stays 6.", vars:[["current","1"],["best","6"]]},
      {cur:8, range:[3,8], hit:[3,4,5,6], info:"Extend: 1 + 4 = 5. Final answer: maximum subarray sum = 6, from [4, −1, 2, 1]. O(n) time, O(1) space.", vars:[["current","5"],["best","6 ✓"]]}
    ]
  }
};
var vizMode = "twosum", vizStep = 0, vizTimer = null;
function renderViz(){
  var v = VIZ[vizMode], s = v.steps[vizStep];
  $("#vizArray").innerHTML = v.arr.map(function(n, i){
    var cls = "cell";
    if (s.hit.indexOf(i) !== -1) cls += " hit";
    else if (i === s.cur) cls += " cur";
    else if (s.range.length && i >= s.range[0] && i <= s.range[1]) cls += " inrange";
    return '<div class="' + cls + '">' + n + '<small>[' + i + ']</small></div>';
  }).join("");
  $("#vizInfo").textContent = s.info;
  $("#vizVars").innerHTML = s.vars.map(function(pair){
    return "<span>" + esc(pair[0]) + " = <b>" + esc(pair[1]) + "</b></span>";
  }).join("");
  $("#vizStep").textContent = "Step " + (vizStep + 1) + " of " + v.steps.length;
  $("#vizPrev").disabled = vizStep === 0;
  $("#vizNext").disabled = vizStep === v.steps.length - 1;
  $("#vizPrev").style.opacity = vizStep === 0 ? .45 : 1;
  $("#vizNext").style.opacity = vizStep === v.steps.length - 1 ? .45 : 1;
}
function stopPlay(){
  if (vizTimer){ clearInterval(vizTimer); vizTimer = null; $("#vizPlay").textContent = "▶ Play"; }
}
$$(".viz-tabs button").forEach(function(b){
  b.addEventListener("click", function(){
    stopPlay();
    vizMode = b.getAttribute("data-viz"); vizStep = 0;
    $$(".viz-tabs button").forEach(function(x){ x.classList.toggle("active", x === b); });
    renderViz();
  });
});
$("#vizNext").addEventListener("click", function(){
  stopPlay();
  if (vizStep < VIZ[vizMode].steps.length - 1){ vizStep++; renderViz(); }
});
$("#vizPrev").addEventListener("click", function(){
  stopPlay();
  if (vizStep > 0){ vizStep--; renderViz(); }
});
$("#vizReset").addEventListener("click", function(){ stopPlay(); vizStep = 0; renderViz(); });
$("#vizPlay").addEventListener("click", function(){
  if (vizTimer){ stopPlay(); return; }
  if (vizStep >= VIZ[vizMode].steps.length - 1) vizStep = 0;
  this.textContent = "❚❚ Pause";
  renderViz();
  vizTimer = setInterval(function(){
    if (vizStep >= VIZ[vizMode].steps.length - 1){ stopPlay(); return; }
    vizStep++; renderViz();
    if (vizStep >= VIZ[vizMode].steps.length - 1) stopPlay();
  }, 1700);
});
renderViz();

/* ---------- clay hop nav (notes) ---------- */
function syncClayNav(which){
  $$(".clay-nav button").forEach(function(b){
    b.classList.toggle("active", b.getAttribute("data-clay") === which);
  });
}
$$(".clay-nav button").forEach(function(b){
  b.addEventListener("click", function(){
    var which = b.getAttribute("data-clay");
    syncClayNav(which);
    if (which === "search"){
      $("#noteSearch").focus();
      $(".notes-scroll").scrollTo({top:0, behavior:"smooth"});
    } else {
      var chip = document.querySelector('.m-chips button[data-note-filter="' + which + '"]');
      if (chip) chip.click();
    }
  });
});
$$(".m-chips button").forEach(function(b){
  b.addEventListener("click", function(){ syncClayNav(b.getAttribute("data-note-filter")); });
});

/* ---------- liquid-glass name-pill nav (batcave) ---------- */
$$(".bat-nav button").forEach(function(b){
  b.addEventListener("click", function(){
    $$(".bat-nav button").forEach(function(x){ x.classList.toggle("active", x === b); });
    var target = b.getAttribute("data-bat") === "missions" ? $("#batMissions") : $("#batCave");
    if (target) target.scrollIntoView({behavior:"smooth", block:"center"});
  });
});
