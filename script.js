const MAX_LIMIT = 50000000;

const users = {
  sam:{
    password:"Sam@203",
    accounts:[
      {label:"Primary",bank:"SBI",accNo:"1111111111",balance:1500000,history:[]},
      {label:"Savings",bank:"HDFC",accNo:"2222222222",balance:3500000,history:[]},
      {label:"Salary",bank:"ICICI",accNo:"3333333333",balance:4200000,history:[]},
      {label:"Business",bank:"Axis",accNo:"4444444444",balance:2800000,history:[]},
      {label:"Investment",bank:"Kotak",accNo:"5555555555",balance:3900000,history:[]},
      {label:"Joint",bank:"SBI",accNo:"6666666666",balance:2100000,history:[]},
      {label:"Travel",bank:"HDFC",accNo:"7777777777",balance:1700000,history:[]},
      {label:"Education",bank:"ICICI",accNo:"8888888888",balance:2600000,history:[]},
      {label:"Emergency",bank:"Axis",accNo:"9999999999",balance:1200000,history:[]},
      {label:"Family",bank:"Kotak",accNo:"1010101010",balance:3100000,history:[]},
      {label:"Digital",bank:"SBI",accNo:"1212121212",balance:900000,history:[]}
    ]
  }
};

/* LOGIN */
function login(){
  let u=username.value.trim().toLowerCase();
  let p=password.value.trim();
  if(users[u] && users[u].password===p){
    localStorage.setItem("user",u);
    localStorage.setItem("accountIndex",0);
    location.href="dashboard.html";
  } else loginMsg.innerText="Invalid login";
}

/* LOGOUT */
function logout(){
  localStorage.clear();
  location.href="login.html";
}

/* INIT DASHBOARD */
window.onload=function(){
  if(!location.pathname.includes("dashboard"))return;
  let u=localStorage.getItem("user");
  let idx=Number(localStorage.getItem("accountIndex"))||0;

  accountSelect.innerHTML=fromAccount.innerHTML=toAccount.innerHTML="";
  users[u].accounts.forEach((a,i)=>{
    let txt=a.label+" – "+a.bank;
    accountSelect.add(new Option(txt,i));
    fromAccount.add(new Option(txt,i));
    toAccount.add(new Option(txt,i));
  });
  accountSelect.value=idx;
  showAccount(idx);
};

function switchAccount(){
  let i=Number(accountSelect.value);
  localStorage.setItem("accountIndex",i);
  showAccount(i);
}

function showAccount(i){
  let u=localStorage.getItem("user");
  let a=users[u].accounts[i];
  accountLabel.innerText=a.label;
  bankName.innerText=a.bank;
  accNo.innerText=a.accNo;
  balance.innerText=a.balance;
  renderHistory(a.history);
}

/* TRANSACTIONS */
function deposit(){updateBalance(+amount.value,"Deposit");}
function withdraw(){updateBalance(-amount.value,"Withdraw");}
function neft(){updateBalance(-transferAmt.value,"NEFT");}
function rtgs(){updateBalance(-transferAmt.value,"RTGS");}

function updateBalance(v,type){
  let u=localStorage.getItem("user");
  let a=users[u].accounts[localStorage.getItem("accountIndex")];
  if(a.balance+v<0)return alert("Insufficient balance");
  if(a.balance+v>MAX_LIMIT)return alert("₹5 Crore limit exceeded");
  a.balance+=v;
  a.history.unshift(`${type} ₹${Math.abs(v)} | ${new Date().toLocaleString("en-IN")}`);
  showAccount(localStorage.getItem("accountIndex"));
}

/* PAY EXTERNAL */
function payExternal(){
  let u=localStorage.getItem("user");
  let a=users[u].accounts[localStorage.getItem("accountIndex")];
  let amt=Number(payAmt.value);
  if(a.balance<amt)return alert("Insufficient balance");
  a.balance-=amt;
  a.history.unshift(`Paid ₹${amt} to ${payName.value} (${payAcc.value})`);
  showAccount(localStorage.getItem("accountIndex"));
}

/* INTERNAL TRANSFER */
function internalTransfer(){
  let u=localStorage.getItem("user");
  let from=users[u].accounts[fromAccount.value];
  let to=users[u].accounts[toAccount.value];
  let amt=Number(internalAmt.value);
  if(from===to)return alert("Same account");
  if(from.balance<amt)return alert("Insufficient balance");
  from.balance-=amt; to.balance+=amt;
  from.history.unshift(`Internal transfer ₹${amt} to ${to.accNo}`);
  to.history.unshift(`Internal transfer ₹${amt} from ${from.accNo}`);
  showAccount(localStorage.getItem("accountIndex"));
}

/* HISTORY */
function renderHistory(list){
  history.innerHTML="";
  if(list.length===0){
    let li=document.createElement("li");
    li.textContent="No transactions yet";
    history.appendChild(li); return;
  }
  list.forEach(t=>{
    let li=document.createElement("li");
    li.textContent=t;
    history.appendChild(li);
  });
}

/* PDF STATEMENT (PRINT TO PDF) */
function downloadStatement(){
  let u=localStorage.getItem("user");
  let a=users[u].accounts[localStorage.getItem("accountIndex")];
  let win=window.open("","Statement");
  win.document.write("<h2>MyBank Transaction Statement</h2>");
  win.document.write("<p><b>Account:</b> "+a.label+" – "+a.bank+"</p>");
  win.document.write("<p><b>Account No:</b> "+a.accNo+"</p><hr>");
  a.history.forEach(h=>win.document.write("<p>"+h+"</p>"));
  win.document.close();
  win.print();
}
