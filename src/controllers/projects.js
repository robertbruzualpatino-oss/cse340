import { body, validationResult } from "express-validator";
import { getUpcomingProjects, getProjectsDetails, createProject, updateProject } from "../models/projects.js";
import { getCategoriesByProjectId } from "../models/categories.js";
import { getAllOrganizations } from "../models/organizations.js";
import { addVolunteer, removeVolunteer, isUserVolunteering } from "../models/volunteers.js";

const NUMBER_OF_UPCOMING_PROJECTS = 5;

const projectValidation = [
    body("title")
        .trim()
        .notEmpty().withMessage("Project title is required.")
        .isLength({ min: 3, max: 200 }).withMessage("Project title must be between 3 and 200 characters."),
    body("description")
        .trim()
        .notEmpty().withMessage("Description is required.")
        .isLength({ max: 1000 }).withMessage("Description must be 1000 characters or fewer."),
    body("location")
        .trim()
        .notEmpty().withMessage("Location is required.")
        .isLength({ max: 200 }).withMessage("Location must be 200 characters or fewer."),
    body("date")
        .notEmpty().withMessage("Event date is required.")
        .isISO8601().withMessage("Please provide a valid date."),
    body("organizationId")
        .notEmpty().withMessage("Organization is required.")
        .isInt({ min: 1 }).withMessage("Please select a valid organization.")
];

const showProjectsPage = async (req, res) => {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    const title = 'Upcoming Service Projects';
    res.render('projects', { title, projects });
};

const showProjectDetailsPage = async (req, res) => {
    const projectId = req.params.id;
    const project = await getProjectsDetails(projectId);

    if (!project) {
        return res.status(404).render('errors/404', { title: 'Page Not Found' });
    }

    const categories = await getCategoriesByProjectId(projectId);
    const userId = req.session?.user?.user_id || null;
    const isVolunteering = await isUserVolunteering(userId, projectId);

    res.render('project', {
        title: project.title,
        project,
        categories,
        isVolunteering
    });
};

const volunteerForProject = async (req, res) => {
    const userId = req.session.user.user_id;
    const projectId = req.params.id;

    try {
        await addVolunteer(userId, projectId);
        req.flash('success', 'You have signed up to volunteer for this project!');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error volunteering for project:', error);
        req.flash('error', 'There was an error signing you up as a volunteer.');
        res.redirect(`/project/${projectId}`);
    }
};

const unvolunteerForProject = async (req, res) => {
    const userId = req.session.user.user_id;
    const projectId = req.params.id;
    const redirectTo = req.query.from === 'dashboard' ? '/dashboard' : `/project/${projectId}`;

    try {
        await removeVolunteer(userId, projectId);
        req.flash('success', 'You have removed yourself as a volunteer for this project.');
        res.redirect(redirectTo);
    } catch (error) {
        console.error('Error removing volunteer signup:', error);
        req.flash('error', 'There was an error removing your volunteer signup.');
        res.redirect(redirectTo);
    }
};

const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Add New Service Project';

    res.render('new-project', { title, organizations });
};

const processNewProjectForm = async (req, res) => {
    const results = validationResult(req);
    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect('/new-project');
    }

    const { organizationId, title, description, location, date } = req.body;

    try {
        await createProject(title, description, location, date, organizationId);
        req.flash('success', 'New service project created successfully!');
        res.redirect('/projects');
    } catch (error) {
        console.error('Error creating new project:', error);
        req.flash('error', 'There was an error creating the service project.');
        res.redirect('/new-project');
    }
};

const showEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const project = await getProjectsDetails(projectId);

    if (!project) {
        return res.status(404).render('errors/404', { title: 'Page Not Found' });
    }

    const organizations = await getAllOrganizations();
    const title = `Edit Project: ${project.title}`;

    res.render('edit-project', { title, project, organizations });
};

const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect(`/edit-project/${projectId}`);
    }

    const { organizationId, title, description, location, date } = req.body;

    try {
        await updateProject(projectId, title, description, location, date, organizationId);
        req.flash('success', 'Service project updated successfully!');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error updating project:', error);
        req.flash('error', 'There was an error updating the service project.');
        res.redirect(`/edit-project/${projectId}`);
    }
};

export {
    showProjectsPage,
    showProjectDetailsPage,
    volunteerForProject,
    unvolunteerForProject,
    showNewProjectForm,
    processNewProjectForm,
    projectValidation,
    showEditProjectForm,
    processEditProjectForm
};