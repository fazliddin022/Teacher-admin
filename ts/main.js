let elTeachersList = document.querySelector(".teachers-list");
let elSearchInp = document.querySelector(".search-inp");
let elStackSelect = document.querySelector(".stack-select");
let elModalWrapper = document.querySelector("#wrapper");
let elModalInner = document.querySelector("#modal-inner");
// Modal open
function showModal(status = false) {
    if (status) {
        elModalWrapper.classList.remove("scale-[0]");
        elModalWrapper.classList.add("scale-[1]");
    }
    else {
        elModalWrapper.classList.remove("scale-[1]");
        elModalWrapper.classList.add("scale-[0]");
    }
}
// Type end
let BaseUrl = "http://localhost:3000";
async function getRequest(url) {
    const res = await fetch(`${BaseUrl}${url}`);
    const data = await res.json();
    return data;
}
// Teachers get all
let teachers;
getRequest("/teachers").then(res => {
    renderTeacher(res, elTeachersList);
    teachers = res;
});
// Teachers render 
function renderTeacher(arr, list) {
    list.innerHTML = null;
    arr.forEach((item, index) => {
        let elTr = document.createElement("tr");
        elTr.innerHTML = `
            <td class="text-center font-bold text-[15px] py-2 border-b-[1px]">${index + 1}</td>
            <td class="text-center font-bold text-[15px] py-2 border-b-[1px]">${item.firstName}</td>
            <td class="text-center font-bold text-[15px] py-2 border-b-[1px]">${item.lastName}</td>
            <td class="text-center font-bold text-[15px] py-2 border-b-[1px]">${item.email}</td>
            <td class="text-center font-bold text-[15px] py-2 border-b-[1px]">${item.phone}</td>
            <td class="text-center font-bold text-[15px] py-2 border-b-[1px]">${item.stackName}</td>
            <td class="text-center font-bold text-[15px] py-2 border-b-[1px] space-x-[10px]">
                <button>
                    <img src="./images/edit.svg" alt="Edit icon" width="20" height="20">
                </button>
                <button data-delete-id="${item.id}" class="delete-btn cursor-pointer">
                    <img src="./images/trash.svg" alt="Delete icon" width="20" height="20">
                </button>
            </td>
        `;
        list.appendChild(elTr);
    });
    // Add event listeners to delete buttons
    document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const id = e.currentTarget.getAttribute("data-delete-id");
            if (id)
                handleDelete(id);
        });
    });
}
// Search part start
elSearchInp.addEventListener("input", (evt) => {
    const filteredTeacher = teachers.filter(item => item.firstName.toLowerCase().includes(evt.target.value.toLowerCase()));
    renderTeacher(filteredTeacher, elTeachersList);
});
// Search part end 
// Select stack start
function renderStacks(arr, list) {
    list.innerHTML = null;
    arr.forEach((item) => {
        let elOption = document.createElement("option");
        elOption.value = item.id;
        elOption.textContent = item.name;
        list.appendChild(elOption);
    });
}
getRequest("/stacks").then(res => renderStacks([{ name: "All" }, ...res], elStackSelect));
elStackSelect.addEventListener("change", (evt) => {
    const id = evt.target.value;
    getRequest(`/teachers?stackId=${id !== "undefined" ? id : ""}`).then(res => {
        renderTeacher(res, elTeachersList);
    });
});
// Select stack end
// Delete part start
function handleDelete(id) {
    showModal(true);
    elModalInner.innerHTML = `
        <h2 class="font-bold text-[22px] mb-4 text-center">
            Are you sure you want to delete?
        </h2>
        <div class="flex items-center justify-between gap-4">
            <button 
                class="cancel-btn w-[45%] p-2 rounded-md font-bold text-white bg-orange-400 cursor-pointer">
                Cancel
            </button>
            <button 
                data-confirm-delete="${id}"
                class="confirm-delete-btn w-[45%] p-2 rounded-md font-bold text-white bg-red-600 cursor-pointer">
                Delete
            </button>
        </div>
    `;
    // Add event listeners for modal buttons
    document.querySelector(".cancel-btn")?.addEventListener("click", handleCancelTeacher);
    document.querySelector(".confirm-delete-btn")?.addEventListener("click", (e) => {
        const deleteId = e.currentTarget.getAttribute("data-confirm-delete");
        if (deleteId)
            handleDeleteTeacher(deleteId);
    });
}
function handleCancelTeacher() {
    showModal(false);
}
function handleDeleteTeacher(id) {
    fetch(`${BaseUrl}/teachers/${id}`, {
        method: "DELETE"
    })
        .then(() => {
        showModal(false);
        return getRequest("/teachers");
    })
        .then(res => {
        teachers = res;
        renderTeacher(res, elTeachersList);
    })
        .catch(err => console.error(err));
}
// Delete part end
