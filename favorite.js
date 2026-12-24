//設常數以利後續維護
const BASE_URL = "https://user-list.alphacamp.io"
const INDEX_URL = BASE_URL + "/api/v1/users/"

const dataPanel = document.querySelector("#data-panel")
const searchForm = document.querySelector("#search-form")
const searchInput = document.querySelector("#search-input")

const users = JSON.parse(localStorage.getItem("favoriteUsers")) || [] //更改資料的來源，從local storage取得，或無資料則回傳空陣列
let filteredUsers = []
const USERS_PER_PAGE = 15

function renderUserList(data) {
  let html = ""

  //迭代資料
  data.forEach((user) => {
    //圖片增加data-id，後續使用dataset找到點擊目標的id
    //data-bs-target不須加#字號
    html += `
        <div class="card position-relative me-4 mb-5" style="width: 12rem;">
          <img src="${user.avatar}" class="card-img-top" alt="avatar" data-bs-toggle="modal" data-bs-target="user-modal" data-id="${user.id}"> 
          <div class="card-body">
            <p class="card-text">${user.name} ${user.surname}</p>
            <button class="btn btn-danger btn-remove-favorite position-absolute bottom-0  end-0 mb-2 me-2" data-id="${user.id}">X</button> 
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

  axios.get(INDEX_URL + id).then((res) => {
    const data = res.data
    modalName.innerText = `${data.name} ${data.surname}`
    modalImg.src = `${data.avatar}`
    modalEmail.innerText = `Email: ${data.email}`
    modalGender.innerText = `Gender: ${data.gender}`
    modalAge.innerText = `Age: ${data.age}`
    modalBirthday.innerText = `Birthday: ${data.birthday}`
  })
}

function removeFromFavorite(id) {
  if (!users.length) return //如果收藏清單是空的，則結束函式

  const userIndex = users.findIndex(user => user.id === id) //取得索引位置
  if (userIndex === -1) return //找不到符合id會回傳-1，則結束函式

  users.splice(userIndex, 1)

  localStorage.setItem("favoriteUsers", JSON.stringify(users)) //更新收藏清單到local storage
  renderUserList(users) //即時更新畫面
}

function renderPaginator(amount) {
  const numberOfPages = Math.ceil(amount / USERS_PER_PAGE) //無條件進位
  let html = ''
  for (let page = 1; page <= numberOfPages; page++) {
    html += `<li class="page-item"><a class="page-link" href="#">${page}</a></li>`
  }
  paginator.innerHTML = html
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

    //如果點擊X按鈕
  } else if (event.target.matches(".btn-remove-favorite")) {
    removeFromFavorite(Number(event.target.dataset.id))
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

renderUserList(getUsersByPage(1)) //渲染畫面
renderPaginator(users.length)
