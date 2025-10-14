import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { ReferralApproval } from '@/types/referral';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id: referralId } = req.query;
    
    if (!referralId || typeof referralId !== 'string') {
      return res.status(400).json({ error: 'Invalid referral ID' });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }

    return handleReviewReferral(req, res, referralId);
  } catch (error) {
    console.error('Referral review API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleReviewReferral(req: NextApiRequest, res: NextApiResponse, referralId: string) {
  try {
    const { decision, comments, conditions, reviewedBy, reviewedByRole } = req.body;
    
    // Validate required fields
    if (!decision || !reviewedBy || !reviewedByRole) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['decision', 'reviewedBy', 'reviewedByRole']
      });
    }
    
    // Validate decision
    const validDecisions = ['approved', 'rejected', 'needs_review'];
    if (!validDecisions.includes(decision)) {
      return res.status(400).json({ 
        error: 'Invalid decision',
        validDecisions
      });
    }
    
    // Validate reviewer role
    const validRoles = ['head_nurse', 'attending_doctor', 'medical_director'];
    if (!validRoles.includes(reviewedByRole)) {
      return res.status(400).json({ 
        error: 'Invalid reviewer role',
        validRoles
      });
    }
    
    // Create approval record
    const approval: ReferralApproval = {
      id: `approval-${Date.now()}`,
      referralId,
      reviewedBy,
      reviewedByRole,
      reviewDate: new Date().toISOString(),
      decision,
      comments: comments || '',
      conditions: conditions || []
    };
    
    // In a real implementation, this would:
    // 1. Save the approval to database
    // 2. Update the referral status
    // 3. Send notifications to relevant parties
    // 4. Create audit log entry
    
    return res.status(200).json({
      success: true,
      data: approval,
      message: `Referral ${decision} successfully`
    });
  } catch (error) {
    console.error('Error reviewing referral:', error);
    return res.status(500).json({ 
      error: 'Failed to review referral',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
