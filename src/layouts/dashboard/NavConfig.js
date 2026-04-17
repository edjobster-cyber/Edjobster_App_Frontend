// component
import Iconify from '../../components/Iconify';

// ----------------------------------------------------------------------

const getIcon = (name) => <Iconify icon={name} width={22} height={22} />;

// Get user data from localStorage and parse it
const getUserData = () => {
  const userData = localStorage.getItem("globalUser");
  if (!userData) return null;
  try {
    const parsed = JSON.parse(userData);
    // If the data is nested under an 'account' property, use that
    return parsed.account ? parsed : parsed;
  } catch (e) {
    console.error('Error parsing user data:', e);
    return null;
  }
};

// Function to get navigation config with fresh user data
const getNavConfig = () => {
  const globalUser = getUserData();

  return [
    {
      title: 'Career Site',
      path: '/dashboard/career-site',
      icon: getIcon('material-symbols:home-outline-rounded')
    },
    {
      title: 'Institute Setting',
      path: '/dashboard/InstituteSettings',
      icon: getIcon('eva:pie-chart-2-fill'),
      children: [
        { title: 'Settings', path: '/dashboard/InstituteSettings/settings' },
        { title: 'Addresses', path: '/dashboard/InstituteSettings/address' },
      ]
    },
    {
      title: 'Users',
      path: '/dashboard/users',
      icon: getIcon('eva:people-fill'),
      children: [
        { title: 'Users List', path: '/dashboard/users/list' },
        ...((globalUser?.is_superuser || globalUser?.account?.role === 'superuser') ? [{
          title: 'Trial Users',
          path: '/dashboard/users/trial-users'
        }] : []),
        { title: 'Approvals', path: '/dashboard/users/approvals' },
        { title: 'Change Password', path: '/dashboard/users/change-password' },
      ].filter(Boolean),
    },
    // {
    //   title: 'Hiring Pipeline',
    //   path: '/dashboard/hiring-pipeline/pipelines',
    //   icon: getIcon('eva:shopping-bag-fill')
    // },
    {
      title: 'Contacts',
      path: '/dashboard/contacts',
      icon: getIcon('material-symbols:connect-without-contact-sharp')
    },
    // { title: 'Email Templates', 
    //   path: '/dashboard/email-templates/templates',
    //   icon:getIcon('mdi:cube-send') 
    // },
    {
      title: 'Modules',
      path: '/dashboard/candidate-settings/modules',
      icon: getIcon('ri:apps-line')
    },
    {
      title: 'Webforms',
      path: '/dashboard/candidate-settings/webforms',
      icon: getIcon('ri:bar-chart-line')
    },
    {
      title: 'Job Boards',
      path: '/dashboard/job-boards',
      icon: getIcon('eva:person-add-fill'),
    },
    {
      title: 'Billing',
      path: '/dashboard/bills',
      icon: getIcon('eva:person-add-fill'),

    },
    {
      title: 'Assessment Categories',
      path: '/dashboard/candidate-settings/assessment-categories',
      icon: getIcon('eva:file-text-fill'),
    },
    {
      title: 'Email Settings',
      path: 'email-templates/',
      icon: getIcon('eva:email-fill'),
      children: [
        { title: 'Email Templates', path: '/dashboard/email-templates/templates' },
        { title: 'Email Categories', path: 'email-templates/categories' },
        { title: 'Email Smtp', path: 'email-templates/emailsetting' },
      ],
    },
    {
      title: 'Prompts Settings',
      path: '/dashboard/prompt',
      icon: getIcon('eva:settings-2-fill'),
      children: [
        { title: 'Candidate Evaluation Criteria', path: '/dashboard/candidate-evaluation' },
      ],
    },
  ];
};

// Export the function to get navigation config
export const getNavigationConfig = getNavConfig;

// For backward compatibility
const newNavBar = getNavConfig();

// Edited above by kundan agrawal for update nav bar section

const mainSideBarData = [
  {
    title: 'Dashboard',
    path: '/dashboard/app',
    icon: getIcon('eva:grid-outline'),
  },
  {
    title: 'Jobs',
    path: '/dashboard/jobs',
    icon: getIcon('eva:pie-chart-2-fill'),
  },
  {
    title: 'Candidates',
    path: '/dashboard/candidates',
    icon: getIcon('eva:people-fill'),
  },
  {
    title: 'Interviews',
    path: '/dashboard/interviews',
    icon: getIcon('eva:shopping-bag-fill'),
  },
  {
    title: 'Assessments',
    path: '/dashboard/assessments',
    icon: getIcon('eva:file-text-fill'),
  },
];

const settingsSideBarData = [
  {
    title: 'Users',
    path: '/dashboard/users',
    icon: getIcon('eva:people-fill'),
    children: [
      { title: 'User List', path: '/dashboard/users/list' },
      { title: 'Approvals', path: '/dashboard/users/approvals' },
      { title: 'Change Password', path: '/dashboard/users/change-password' },
    ],
  },
  {
    title: 'Hiring Pipeline',
    path: '/dashboard/hiring-pipeline/pipelines',
    icon: getIcon('eva:shopping-bag-fill'),
  },
  {
    title: 'Email Templates',
    path: '/dashboard/email-templates',
    icon: getIcon('eva:file-text-fill'),
    children: [
      { title: 'Categories', path: '/dashboard/email-templates/categories' },
      { title: 'Templates', path: '/dashboard/email-templates/templates' },
    ],
  },
  {
    title: 'Candidate Settings',
    path: '/dashboard/candidate-settings',
    icon: getIcon('eva:lock-fill'),
    children: [
      { title: 'Fields', path: '/dashboard/candidate-settings/fields' },
      { title: 'Webforms', path: '/dashboard/candidate-settings/webforms' },
      { title: 'Assessment Categories', path: '/dashboard/candidate-settings/assessment-categories' },
    ],
  },
  {
    title: 'Job Boards',
    path: '/dashboard/job-boards',
    icon: getIcon('eva:person-add-fill'),
  },
  {
    title: 'Billing',
    path: '/dashboard/billing',
    icon: getIcon('eva:person-add-fill'),
  },
];

export { newNavBar, mainSideBarData, settingsSideBarData };
