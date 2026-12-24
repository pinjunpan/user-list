//設常數以利後續維護
const BASE_URL = "https://user-list.alphacamp.io"
const INDEX_URL = BASE_URL + "/api/v1/users/"

const users = []
let filteredUsers = []
const USERS_PER_PAGE = 15

const dataPanel = document.querySelector("#data-panel");
const searchForm = document.querySelector("#search-form")
const searchInput = document.querySelector("#search-input")
const paginator = document.querySelector("#paginator")

function renderUserList(data) {
  let html = ""

  //迭代資料
  data.forEach((user) => {
    //圖片增加data-id，後續使用dataset找到點擊目標的id
    html += `
        <div class="card position-relative me-4 mb-5" style="width: 12rem;">
          <img src="${user.avatar}" class="card-img-top object-fit-contain" alt="avatar" data-bs-toggle="modal" data-bs-target="user-modal" data-id="${user.id}">
          <div class="card-body">
            <p class="card-text">${user.name} ${user.surname}</p>
            <button class="btn btn-info btn-add-favorite position-absolute bottom-0  end-0 mb-2 me-2" data-id="${user.id}">+</button> 
          </div>
    </div>`

    dataPanel.innerHTML = html
  })
}

function showUserModal(id) {
  //取得待修改的元素
  const modalName = document.querySelector("#user-modal-title")
  const modalImg = document.querySelector("#user-modal-img")
  const modalEmail = document.querySelector("#user-modal-email")
  const modalGender = document.querySelector("#user-modal-gender")
  const modalAge = document.querySelector("#user-modal-age")
  const modalBirthday = document.querySelector("#user-modal-birthday")

  axios.get(INDEX_URL + id)
    .then((res) => {
      const data = res.data
      modalName.innerText = `${data.name} ${data.surname}`
      modalImg.src = `${data.avatar}`
      modalEmail.innerText = `Email: ${data.email}`
      modalGender.innerText = `Gender: ${data.gender}`
      modalAge.innerText = `Age: ${data.age}`
      modalBirthday.innerText = `Birthday: ${data.birthday}`
    })
}

function addToFavorite(id) {
  const list = JSON.parse(localStorage.getItem("favoriteUsers")) || [] //取得local storage的資料需字串轉物件再做使用，或無資料則回傳空陣列
  const user = users.find(user => user.id === id) //.find()回傳第一個符合條件的值，第1個id是users的，第2個是參數

  //避免重複收藏，結束函式
  //.some()回傳布林值
  if (list.some(user => user.id === id)) {
    return alert("此人已在收藏名單中！")
  }

  list.push(user)
  localStorage.setItem("favoriteUsers", JSON.stringify(list)) //把更新後的收藏清單同步到local storage
}

function renderPaginator(amount) {
  const numberOfPages = Math.ceil(amount / USERS_PER_PAGE) //無條件進位
  let html = ''
  for (let page = 1; page <= numberOfPages; page++) {
    html += `<li class="page-item"><a class="page-link" href="#" data-page=${page}>${page}</a></li>`
  }
  paginator.innerHTML = html
}

function getUsersByPage(page) {
  const data = filteredUsers.length ? filteredUsers : users //如果filteredUsers長度大於0，代表filteredUsers有內容，則使用filteredUsers資料，否則使用users資料
  const startIndex = (page - 1) * USERS_PER_PAGE

  return data.slice(startIndex, startIndex + USERS_PER_PAGE)
}

//加入監聽器，使用命名函式較容易除錯
dataPanel.addEventListener("click", function onPanelClicked(event) {
  //條件篩選，如果點擊圖片
  if (event.target.matches(".card-img-top")) {
    //使用dataset找到點擊目標的id
    showUserModal(Number(event.target.dataset.id))

    //如果點擊+按鈕
  } else if (event.target.matches(".btn-add-favorite")) {
    addToFavorite(Number(event.target.dataset.id))
  }
})

searchForm.addEventListener("submit", event => {
  event.preventDefault() //取消預設跳轉行為

  const keyword = searchInput.value.trim().toLowerCase() //取值，去頭去尾，轉成小寫以利後續比較

  filteredUsers = users.filter(user => `${user.name} ${user.surname}`.toLowerCase().includes(keyword)) //.filter()篩選陣列，會回傳新陣列

  if (filteredUsers.length === 0) {
    return alert("Cannot find users with keyword: " + keyword)
  } //條件篩選，找不到user則結束函式

  renderUserList(getUsersByPage(1)) //渲染搜尋後的第1頁結果
  renderPaginator(filteredUsers.length)
})

paginator.addEventListener("click", event => {
  if (event.target.tagName !== 'A') return //如果點擊不是<a></a>標籤，則結束函式
  renderUserList(getUsersByPage(event.target.dataset.page))
})

axios
  .get(INDEX_URL) //get Index API
  .then((response) => {
    //取得資料加入users陣列
    users.push(...response.data.results) //使用...展開陣列資料
    renderUserList(getUsersByPage(1)) //渲染畫面
    renderPaginator(users.length)
  })
  .catch((err) => console.log(err))
