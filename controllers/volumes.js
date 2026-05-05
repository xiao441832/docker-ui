import { docker } from '../server.js';

export const Volumes = async function(req, res) {
    let container_volumes = [];
    let volume_list = '';

    // Table header
    volume_list = `<thead>
                        <tr>
                            <th class="w-1"><input class="form-check-input m-0 align-middle" name="select" type="checkbox" aria-label="全选" onclick="selectAll()"></th>
                            <th><label class="table-sort" data-sort="sort-type">类型</label></th>
                            <th><label class="table-sort" data-sort="sort-name">名称</label></th>
                            <th><label class="table-sort" data-sort="sort-city">挂载点</label></th>
                            <th><label class="table-sort" data-sort="sort-score">状态</label></th>
                            <th><label class="table-sort" data-sort="sort-date">创建时间</label></th>
                            <th><label class="table-sort" data-sort="sort-quantity">大小</label></th>
                            <th><label class="table-sort" data-sort="sort-progress">操作</label></th>
                        </tr>
                    </thead>
                    <tbody class="table-tbody">`

    // List all containers
    let containers = await docker.listContainers({ all: true });

    // Get the first 6 volumes from each container
    for (let i = 0; i < containers.length; i++) {
        try { container_volumes.push({type: containers[i].Mounts[0].Type, source: containers[i].Mounts[0].Source}); } catch { } 
        try { container_volumes.push({type: containers[i].Mounts[1].Type, source: containers[i].Mounts[1].Source}); } catch { }
        try { container_volumes.push({type: containers[i].Mounts[2].Type, source: containers[i].Mounts[2].Source}); } catch { }
        try { container_volumes.push({type: containers[i].Mounts[3].Type, source: containers[i].Mounts[3].Source}); } catch { }
        try { container_volumes.push({type: containers[i].Mounts[4].Type, source: containers[i].Mounts[4].Source}); } catch { }
        try { container_volumes.push({type: containers[i].Mounts[5].Type, source: containers[i].Mounts[5].Source}); } catch { }
    }
    
    // List ALL volumes
    let list = await docker.listVolumes({ all: true });
    let volumes = list.Volumes;

    // Create a table row for each volume
    for (let i = 0; i < volumes.length; i++) {
        let volume = volumes[i];
        let name = "" + volume.Name;
        let mount = "" + volume.Mountpoint;
        let type = "绑定";

        // Check if the volume is being used by any of the containers
        let status = '';
        if (container_volumes.some(volume => volume.source === mount)) { status = "使用中"; }
        if (container_volumes.some(volume => volume.source === mount && volume.type === 'volume')) { type = "卷"; }

        let row = `
        <tr>
            <td><input class="form-check-input m-0 align-middle" name="select" value="${name}" type="checkbox" aria-label="选择"></td>
            <td class="sort-type">${type}</td>
            <td class="sort-name">${name}</td>
            <td class="sort-city">${mount}</td>
            <td class="sort-score text-green">${status}</td>
            <td class="sort-date" data-date="1628122643">${volume.CreatedAt}</td>
            <td class="sort-quantity">MB</td>
            <td class="text-end"><a class="btn" href="#">详情</a></td>
        </tr>`
    
        volume_list += row;    
    }

    volume_list += `</tbody>`

    
    res.render("volumes", {
        name: req.session.user,
        role: req.session.role,
        avatar: req.session.user.charAt(0).toUpperCase(),
        volume_list: volume_list,
        volume_count: volumes.length,
        alert: '',
    });

}

export const addVolume = async function(req, res) {
    
    let volume = req.body.volume;

    docker.createVolume({
        Name: volume
    });
    res.redirect("/volumes");
}


export const removeVolume = async function(req, res) {
    let volumes = req.body.select;
    
    if (typeof(volumes) == 'string') {
        volumes = [volumes];
    }

    for (let i = 0; i < volumes.length; i++) {
        
        if (volumes[i] != 'on') {
            try {
                console.log(`Removing volume: ${volumes[i]}`);
                let volume = docker.getVolume(volumes[i]);
                await volume.remove();
            } catch (error) {
                console.log(`Unable to remove volume: ${volumes[i]}`);
            }
        }
    }

    res.redirect("/volumes");
}


// docker.df(volume.Name).then((data) => {
//     for (let key in data) {
//         console.log(data[key]);
//     }
// });
