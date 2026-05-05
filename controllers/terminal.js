export const Terminal = async function(req, res) {
    res.render("terminal", {
        name: req.session.user || 'Dev',
        role: req.session.role || 'Dev',
        avatar: req.session.user.charAt(0).toUpperCase(),
        alert: '',
    });
}
