'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Navbar } from '@/components/Navbar';
import { EarningsCounter } from '@/components/EarningsCounter';
import { useActivityTracker } from '@/hooks/useActivityTracker';
import { useSocket } from '@/components/providers/SocketProvider';

interface Project {
  id: string;
  name: string;
  ticker: string;
  description: string;
  website_url: string;
  token_address: string;
  logo_url: string;
  reward_per_view: string;
  featured: boolean;
  unique_viewers: number;
}

export default function BrowsePage() {
  const { connected } = useWallet();
  const router = useRouter();
  const { socket, sessionToken } = useSocket();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Track activity
  useActivityTracker({ activityType: 'browse_projects' });

  useEffect(() => {
    if (!connected) {
      router.push('/');
      return;
    }

    fetchProjects();
  }, [connected, router]);

  const fetchProjects = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/projects`);
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectClick = (project: Project) => {
    setSelectedProject(project);

    // Notify backend of project view
    if (socket && sessionToken) {
      socket.emit('view_project', {
        sessionToken,
        projectId: project.id,
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <EarningsCounter />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Browse Projects</h1>
          <p className="text-white/70">
            Earn ${(0.0001).toFixed(4)}/second while exploring new tokens
          </p>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => handleProjectClick(project)}
              className="bg-dark/50 backdrop-blur p-6 rounded-xl border border-primary/20 card-hover cursor-pointer"
            >
              {/* Featured Badge */}
              {project.featured && (
                <div className="mb-4">
                  <span className="bg-gradient-to-r from-primary to-secondary px-3 py-1 rounded-full text-xs font-bold">
                    ⭐ FEATURED
                  </span>
                </div>
              )}

              {/* Logo Placeholder */}
              <div className="w-16 h-16 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-xl mb-4 flex items-center justify-center">
                {project.logo_url ? (
                  <img
                    src={project.logo_url}
                    alt={project.name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <span className="text-2xl font-bold">{project.ticker.substring(0, 2)}</span>
                )}
              </div>

              {/* Project Info */}
              <h3 className="text-2xl font-bold mb-2">{project.name}</h3>
              <div className="text-primary font-mono mb-3">${project.ticker}</div>
              <p className="text-white/70 text-sm mb-4 line-clamp-3">
                {project.description || 'No description available'}
              </p>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm">
                <div className="text-white/60">
                  👁️ {project.unique_viewers || 0} viewers
                </div>
                <div className="text-secondary font-bold">
                  +${parseFloat(project.reward_per_view).toFixed(4)}
                </div>
              </div>

              {/* Website Link */}
              {project.website_url && (
                <a
                  href={project.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="mt-4 block text-center py-2 bg-primary/20 hover:bg-primary/30 rounded-lg text-sm transition-colors"
                >
                  Visit Website →
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Empty State */}
        {projects.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold mb-2">No Projects Yet</h3>
            <p className="text-white/60 mb-6">
              Be the first to list your project!
            </p>
            <button
              onClick={() => router.push('/submit')}
              className="btn-primary"
            >
              Submit Project
            </button>
          </div>
        )}
      </div>

      {/* Project Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-dark border border-primary/30 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">{selectedProject.name}</h2>
                <div className="text-primary font-mono text-lg">${selectedProject.ticker}</div>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="text-white/60 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-sm text-white/60 mb-2">Description</h4>
                <p className="text-white/90">{selectedProject.description}</p>
              </div>

              {selectedProject.token_address && (
                <div>
                  <h4 className="text-sm text-white/60 mb-2">Token Address</h4>
                  <code className="block bg-darker p-3 rounded-lg text-sm font-mono break-all">
                    {selectedProject.token_address}
                  </code>
                </div>
              )}

              <div className="flex flex-wrap gap-4">
                {selectedProject.website_url && (
                  <a
                    href={selectedProject.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex-1 text-center"
                  >
                    Visit Website
                  </a>
                )}
              </div>

              <div className="bg-secondary/10 border border-secondary/30 rounded-lg p-4 text-center">
                <div className="text-secondary font-bold text-lg mb-1">
                  You earned +${parseFloat(selectedProject.reward_per_view).toFixed(4)} USDC
                </div>
                <div className="text-white/60 text-sm">
                  For viewing this project
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

