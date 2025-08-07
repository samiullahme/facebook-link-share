import React from 'react';
import PlaceholderPage from '../../components/common/PlaceholderPage';

const VerifyEmail = () => {
  return (
    <PlaceholderPage 
      title="Verify Email"
      description="Please check your email and click the verification link to activate your account."
    />
  );
};

export default VerifyEmail;

// Create remaining pages
export const SubmitLink = () => <PlaceholderPage title="Submit Link" description="Submit new Facebook links to share with your audience." />;
export const ShareLink = () => <PlaceholderPage title="Share Link" description="Share your links across different platforms and channels." />;
export const MyShares = () => <PlaceholderPage title="My Shares" description="View and manage all your shared links and their performance." />;
export const Profile = () => <PlaceholderPage title="Profile" description="Manage your account settings and personal information." />;
export const Subscription = () => <PlaceholderPage title="Subscription" description="Manage your subscription plan and billing information." />;
export const Analytics = () => <PlaceholderPage title="Analytics" description="View detailed analytics and insights for your shared links." />;
export const Leaderboard = () => <PlaceholderPage title="Leaderboard" description="See top performers and compare your engagement metrics." />;
export const Reports = () => <PlaceholderPage title="Reports" description="Generate and view comprehensive reports on your link performance." />;
export const About = () => <PlaceholderPage title="About" description="Learn more about the Facebook Link Share Platform." />;
export const Contact = () => <PlaceholderPage title="Contact" description="Get in touch with our support team." />;
export const Help = () => <PlaceholderPage title="Help" description="Find answers to frequently asked questions and get help." />;