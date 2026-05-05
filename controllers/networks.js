import { docker } from '../server.js';


export const Networks = async function(req, res) {


    let container_networks = [];
    // List all containers
    let containers = await docker.listContainers({ all: true });
    for (let i = 0; i < containers.length; i++) {
        let network_name = containers[i].HostConfig.NetworkMode;
        try { container_networks.push(containers[i].NetworkSettings.Networks[network_name].NetworkID) } catch {}
    }


    let networks = await docker.listNetworks({ all: true });

    let network_list = `
        <thead>
            <tr>
                <th class="w-1"><input class="form-check-input m-0 align-middle" name="select" type="checkbox" aria-label="全选" onclick="selectAll()"></th>
                <th><label class="table-sort" data-sort="sort-name">名称</label></th>
                <th><label class="table-sort" data-sort="sort-city">ID</label></th>
                <th><label class="table-sort" data-sort="sort-score">状态</label></th>
                <th><label class="table-sort" data-sort="sort-date">创建时间</label></th>
                <th><label class="table-sort" data-sort="sort-progress">操作</label></th>
            </tr>
        </thead>
        <tbody class="table-tbody">`


    for (let i = 0; i < networks.length; i++) {

        // let date = new Date(images[i].Created * 1000);
        // let created = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        
        let status = '';
        if (container_networks.includes(networks[i].Id)) {
            status = `使用中`;
        }

        let details = `
            <tr>
                <td><input class="form-check-input m-0 align-middle" name="select" value="${networks[i].Id}" type="checkbox" aria-label="选择"></td>
                <td class="sort-name">${networks[i].Name}</td>
                <td class="sort-city">${networks[i].Id}</td>
                <td class="sort-score text-green">${status}</td>
                <td class="sort-date" data-date="1628122643">${networks[i].Created}</td>
                <td class="text-end"><a class="btn" href="#">详情</a></td>
            </tr>`
            network_list += details;
    }
    
    network_list += `</tbody>`

    res.render("networks", {
        name: req.session.user,
        role: req.session.role,
        avatar: req.session.user.charAt(0).toUpperCase(),
        network_list: network_list,
        network_count: networks.length,
        alert: '',
    });
}




export const removeNetwork = async function(req, res) {
    let networks = req.body.select;

    if (typeof(networks) == 'string') {
        networks = [networks];
    }

    for (let i = 0; i < networks.length; i++) {
        
        if (networks[i] != 'on') {
            try {
                console.log(`Removing network: ${networks[i]}`);
                let network = docker.getNetwork(networks[i]);
                await network.remove();
            } catch (error) {
                console.log(`Unable to remove network: ${networks[i]}`);
            }
        }
    }
    res.redirect("/networks");
}
