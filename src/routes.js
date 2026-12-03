import express from 'express';
import { showHomePage } from './controllers/index.js';
import {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm,
    organizationValidation
} from './controllers/organizations.js';
import {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    projectValidation,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm
} from './controllers/projects.js';
import {
    showCategoriesPage,
    showCategoryDetailsPage,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    showNewCategoryForm,
    showEditCategoryForm,
    categoryValidation,
    processNewCategoryForm,
    processEditCategoryForm
} from './controllers/categories.js';
import { showUserRegistrationForm, processUserRegistrationForm, showLoginForm, processLoginForm, processLogout, requireLogin, showDashboard } from './controllers/users.js';
import { testErrorPage } from './controllers/errors.js';

const router = express.Router();

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/new-organization', showNewOrganizationForm);
router.get('/new-project', showNewProjectForm);
router.get('/new-category', showNewCategoryForm);
router.get('/assign-categories/:projectId', showAssignCategoriesForm)
router.get('/edit-organization/:id', showEditOrganizationForm);
router.get('/edit-project/:id', showEditProjectForm);
router.get('/edit-category/:id', showEditCategoryForm);
router.post('/new-organization', organizationValidation, processNewOrganizationForm);
router.post('/new-project', projectValidation, processNewProjectForm);
router.post('/new-category', categoryValidation, processNewCategoryForm);
router.post('/assign-categories/:projectId', processAssignCategoriesForm);
router.post('/edit-organization/:id', organizationValidation, processEditOrganizationForm);
router.post('/edit-project/:id', projectValidation, processEditProjectForm);
router.post('/edit-category/:id', categoryValidation, processEditCategoryForm);
router.post('/register', processUserRegistrationForm);
router.post('/login', processLoginForm);
router.get('/projects', showProjectsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/categories', showCategoriesPage);
router.get('/category/:id', showCategoryDetailsPage);
router.get('/register', showUserRegistrationForm);
router.get('/login', showLoginForm);
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard);

router.get('/test-error', testErrorPage);

export default router;