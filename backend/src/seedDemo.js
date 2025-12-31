const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Issue = require('./models/Issue');
const Vote = require('./models/Vote');
const Comment = require('./models/Comment');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected for seeding');
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};

const seedDemoData = async () => {
    try {
        // Clear existing data
        await User.deleteMany({});
        await Issue.deleteMany({});
        await Vote.deleteMany({});
        await Comment.deleteMany({});
        
        console.log('Cleared existing data');

        // Create demo users
        const demoUsers = [
            {
                username: 'john_doe',
                email: 'john@demo.com',
                password: await bcrypt.hash('demo123', 10),
                points: 150,
                badges: ['Reporter', 'Voter', 'Commenter'],
                isActive: true
            },
            {
                username: 'jane_smith',
                email: 'jane@demo.com',
                password: await bcrypt.hash('demo123', 10),
                points: 200,
                badges: ['Reporter', 'Community Helper', 'Top Contributor'],
                isActive: true
            },
            {
                username: 'mike_wilson',
                email: 'mike@demo.com',
                password: await bcrypt.hash('demo123', 10),
                points: 75,
                badges: ['Voter'],
                isActive: true
            },
            {
                username: 'admin_user',
                email: 'admin@demo.com',
                password: await bcrypt.hash('admin123', 10),
                points: 500,
                badges: ['Super User', 'Issue Resolver', 'Top Contributor'],
                role: 'admin',
                isActive: true
            }
        ];

        const users = await User.insertMany(demoUsers);
        console.log('Created demo users');

        // Create demo issues
        const demoIssues = [
            {
                title: 'Broken Streetlight on Main Street',
                description: 'The streetlight at the intersection of Main Street and 1st Avenue has been out for over a week. This creates a safety hazard for pedestrians and drivers, especially during evening hours.',
                category: 'infrastructure',
                priority: 'high',
                location: 'Main Street & 1st Avenue intersection',
                status: 'open',
                user: users[0]._id,
                upvotes: 15,
                downvotes: 2,
                imageUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'
            },
            {
                title: 'Potholes on Oak Avenue Need Repair',
                description: 'Multiple large potholes have formed on Oak Avenue between 3rd and 5th streets. These are causing damage to vehicles and creating dangerous driving conditions.',
                category: 'transportation',
                priority: 'medium',
                location: 'Oak Avenue (3rd to 5th Street)',
                status: 'in-progress',
                user: users[1]._id,
                upvotes: 23,
                downvotes: 1,
                imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'
            },
            {
                title: 'Park Playground Equipment Needs Maintenance',
                description: 'Several pieces of playground equipment in Central Park are showing signs of wear and potential safety issues. The swing set chains are rusted and one slide has a crack.',
                category: 'safety',
                priority: 'medium',
                location: 'Central Park Playground',
                status: 'open',
                user: users[2]._id,
                upvotes: 8,
                downvotes: 0,
                imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400'
            },
            {
                title: 'Illegal Dumping Behind Shopping Center',
                description: 'Large amounts of trash and debris have been illegally dumped behind the Westside Shopping Center. This is creating environmental and health concerns for the community.',
                category: 'environment',
                priority: 'high',
                location: 'Behind Westside Shopping Center',
                status: 'open',
                user: users[0]._id,
                upvotes: 31,
                downvotes: 3,
                imageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400'
            },
            {
                title: 'Community Garden Water System Broken',
                description: 'The irrigation system at the community garden has been malfunctioning for two weeks. Plants are dying and volunteers cannot maintain the garden properly.',
                category: 'community',
                priority: 'medium',
                location: 'Community Garden on Elm Street',
                status: 'resolved',
                user: users[1]._id,
                upvotes: 12,
                downvotes: 0,
                imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400'
            },
            {
                title: 'Noise Complaints from Construction Site',
                description: 'Construction work at the new apartment complex is starting before 6 AM and continuing past 10 PM, violating city noise ordinances and disturbing residents.',
                category: 'community',
                priority: 'low',
                location: '123 Pine Street Construction Site',
                status: 'closed',
                user: users[2]._id,
                upvotes: 6,
                downvotes: 2
            }
        ];

        const issues = await Issue.insertMany(demoIssues);
        console.log('Created demo issues');

        // Create demo votes
        const demoVotes = [];
        issues.forEach((issue, issueIndex) => {
            users.forEach((user, userIndex) => {
                if (userIndex !== issueIndex % users.length) { // Don't vote on own issues
                    demoVotes.push({
                        user: user._id,
                        issue: issue._id,
                        voteType: Math.random() > 0.2 ? 'upvote' : 'downvote'
                    });
                }
            });
        });

        await Vote.insertMany(demoVotes);
        console.log('Created demo votes');

        // Create demo comments
        const demoComments = [
            {
                issue: issues[0]._id,
                user: users[1]._id,
                content: 'I walk by this intersection every day and can confirm this is a serious safety issue. The city should prioritize this repair.'
            },
            {
                issue: issues[0]._id,
                user: users[2]._id,
                content: 'Has anyone contacted the city utilities department about this? I can help make some calls if needed.'
            },
            {
                issue: issues[1]._id,
                user: users[0]._id,
                content: 'These potholes damaged my car tire last week. Definitely needs immediate attention!'
            },
            {
                issue: issues[1]._id,
                user: users[3]._id,
                content: 'Update: City maintenance crew was seen surveying the area yesterday. Repair work should begin soon.'
            },
            {
                issue: issues[2]._id,
                user: users[1]._id,
                content: 'As a parent, I really appreciate you reporting this. Child safety should be our top priority.'
            },
            {
                issue: issues[3]._id,
                user: users[2]._id,
                content: 'I live nearby and the smell is getting worse. Thank you for bringing attention to this issue.'
            },
            {
                issue: issues[4]._id,
                user: users[0]._id,
                content: 'Great news! The water system has been repaired and the garden is back to normal. Thanks to everyone who supported this issue.'
            }
        ];

        await Comment.insertMany(demoComments);
        console.log('Created demo comments');

        console.log('\n🎉 Demo data seeded successfully!');
        console.log('\n📋 Demo Accounts Created:');
        console.log('👤 john_doe (john@demo.com) - Password: demo123');
        console.log('👤 jane_smith (jane@demo.com) - Password: demo123');
        console.log('👤 mike_wilson (mike@demo.com) - Password: demo123');
        console.log('👤 admin_user (admin@demo.com) - Password: admin123 [ADMIN]');
        console.log('\n📊 Created:');
        console.log(`- ${users.length} demo users`);
        console.log(`- ${issues.length} demo issues`);
        console.log(`- ${demoVotes.length} demo votes`);
        console.log(`- ${demoComments.length} demo comments`);

    } catch (error) {
        console.error('Error seeding demo data:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Run the seeder
connectDB().then(() => {
    seedDemoData();
});
