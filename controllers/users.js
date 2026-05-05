import { User } from '../database/models.js';

export const Users = async (req, res) => {
   
    let user_list = `
    <tr>
        <th><input class="form-check-input" type="checkbox" aria-label="全选"></th>
        <th>ID</th>
        <th>头像</th>
        <th>姓名</th>
        <th>用户名</th>
        <th>邮箱</th>
        <th>UUID</th>
        <th>角色</th>
        <th>上次登录</th>
        <th>状态</th>
        <th>操作</th>
    </tr>`

    let allUsers = await User.findAll();
    allUsers.forEach((account) => {

        let active = '<span class="badge badge-outline text-green" title="该用户最近 30 天内登录过。">近期活跃</span>'
        let lastLogin = new Date(account.lastLogin);
        let currentDate = new Date();
        let days = Math.floor((currentDate - lastLogin) / (1000 * 60 * 60 * 24));
        let avatar = account.username.charAt(0);

        if (days > 30) {
            active = '<span class="badge badge-outline text-grey" title="该用户最近 30 天内未登录。">不活跃</span>';
        }



        let info = `
        <tr>
            <td><input class="form-check-input" type="checkbox" aria-label="选择"></td>
            <td>${account.id}</td>
            <td><span class="avatar avatar-sm bg-green-lt">${avatar}</span></span>
            <td>${account.name}</td>
            <td>${account.username}</td>
            <td>${account.email}</td>
            <td>${account.UUID}</td>
            <td>${account.role}</td>
            <td>${account.lastLogin}</td>
            <td>${active}</td>
            <td><a href="#" class="btn">查看</a></td>
        </tr>`

        user_list += info;
    });


    res.render("users", {
        name: req.session.user,
        role: req.session.role,
        avatar: req.session.user.charAt(0).toUpperCase(),
        user_list: user_list,
        alert: ''
    });

}
