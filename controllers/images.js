import { docker } from '../server.js';
import { addAlert } from './dashboard.js';

export const Images = async function(req, res) {

    let action = req.params.action;

    if (action == "remove") {
        let images = req.body.select;

        if (typeof(images) == 'string') {
            images = [images];
        }

        for (let i = 0; i < images.length; i++) {
            if (images[i] != 'on') {
                try {
                    console.log(`Removing image: ${images[i]}`);
                    let image = docker.getImage(images[i]);
                    await image.remove();
                } catch (error) {
                    console.log(`Unable to remove image: ${images[i]}`);
                }
            }
        }
        res.redirect("/images");
        return;
    } else if (action == "add") {
        let image = req.body.image;
        let tag = req.body.tag || 'latest';

        try {
            console.log(`Pulling image: ${image}:${tag}`);
            await docker.pull(`${image}:${tag}`);
        } catch (error) {
            console.log(`Unable to pull image: ${image}:${tag}`);
        }
        res.redirect("/images");
        return;
    }

    let containers = await docker.listContainers({ all: true });
    let container_images = [];
    for (let i = 0; i < containers.length; i++) {
        container_images.push(containers[i].Image);
    }

    let images = await docker.listImages({ all: true });

    let image_list = `
    <thead>
        <tr>
            <th class="w-1"><input class="form-check-input m-0 align-middle" name="select" type="checkbox" aria-label="全选" onclick="selectAll()"></th>
            <th><label class="table-sort" data-sort="sort-name">名称</label></th>
            <th><label class="table-sort" data-sort="sort-type">标签</label></th>
            <th><label class="table-sort" data-sort="sort-city">ID</label></th>
            <th><label class="table-sort" data-sort="sort-score">状态</label></th>
            <th><label class="table-sort" data-sort="sort-date">创建时间</label></th>
            <th><label class="table-sort" data-sort="sort-quantity">大小</label></th>
            <th><label class="table-sort" data-sort="sort-progress">操作</label></th>
        </tr>
    </thead>
    <tbody class="table-tbody">`


    for (let i = 0; i < images.length; i++) {

        let name = '';
        let tag = ''; 
        try { name = images[i].RepoTags[0].split(':')[0]; } catch {}
        try { tag = images[i].RepoTags[0].split(':')[1]; } catch {}

        let date = new Date(images[i].Created * 1000);
        let created = date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });

        let size = images[i].Size / 1000 / 1000; // to match docker desktop
        size = size.toFixed(2);

        let status = '';
        if (container_images.includes(images[i].RepoTags[0])) {
            status = '使用中';
        }

        let details = `
            <tr>
                <td><input class="form-check-input m-0 align-middle" name="select" value="${images[i].Id}" type="checkbox" aria-label="选择"></td>
                <td class="sort-name">${name}</td>
                <td class="sort-type">${tag}</td>
                <td class="sort-city">${images[i].Id}</td>
                <td class="sort-score text-green">${status}</td>
                <td class="sort-date" data-date="1628122643">${created}</td>
                <td class="sort-quantity">${size} MB</td>
                <td class="text-end"><a class="btn" href="#"><svg xmlns="http://www.w3.org/2000/svg" class="icon-tabler icon-tabler-player-play" width="24" height="24" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"></path><path d="M7 4v16l13 -8z"></path></svg></a></td>
            </tr>`
        image_list += details;
    }
    
    image_list += `</tbody>`

    
    res.render("images", {
        name: req.session.user,
        role: req.session.role,
        avatar: req.session.user.charAt(0).toUpperCase(),
        image_list: image_list,
        image_count: images.length,
        alert: '',
    });

}
