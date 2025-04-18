import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Check, Clock, RefreshCw, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { format, formatDistanceToNow } from 'date-fns';
import { toast } from 'react-hot-toast';
import billingService from '@/services/billingService';

const SubscriptionTab = ({ subscription, tenantId, onUpdate, loading }) => {
  const [plans, setPlans] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [upgrading, setUpgrading] = useState(false);
  const [cancelingSubscription, setCancelingSubscription] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await billingService.getAllSubscriptionPlans();
        setPlans(response.data || []);
      } catch (error) {
        console.error('Error fetching subscription plans:', error);
        toast.error('Failed to load subscription plans');
      }
    };

    fetchPlans();
  }, []);

  const handleUpgradeClick = (plan) => {
    setSelectedPlan(plan);
    setOpenDialog(true);
  };

  const handleConfirmUpgrade = async () => {
    if (!selectedPlan || !tenantId) return;

    setUpgrading(true);
    try {
      // If there's an existing subscription, update it
      if (subscription) {
        await billingService.updateSubscription(subscription.id, {
          planId: selectedPlan.id,
          status: 'active'
        });
      } else {
        // Create new subscription
        const startDate = new Date();
        const endDate = new Date();
        
        // Set end date based on interval
        if (selectedPlan.interval === 'monthly') {
          endDate.setMonth(endDate.getMonth() + 1);
        } else if (selectedPlan.interval === 'quarterly') {
          endDate.setMonth(endDate.getMonth() + 3);
        } else if (selectedPlan.interval === 'annual') {
          endDate.setFullYear(endDate.getFullYear() + 1);
        }

        await billingService.createSubscription({
          tenantId,
          planId: selectedPlan.id,
          status: 'active',
          startDate,
          endDate,
          autoRenew: true
        });
      }

      toast.success('Subscription updated successfully');
      setOpenDialog(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating subscription:', error);
      toast.error('Failed to update subscription');
    } finally {
      setUpgrading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!subscription) return;

    setCancelingSubscription(true);
    try {
      await billingService.cancelSubscription(subscription.id);
      toast.success('Subscription canceled successfully');
      setShowCancelConfirm(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error canceling subscription:', error);
      toast.error('Failed to cancel subscription');
    } finally {
      setCancelingSubscription(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500 hover:bg-green-600">Active</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Pending</Badge>;
      case 'canceled':
        return <Badge className="bg-gray-500 hover:bg-gray-600">Canceled</Badge>;
      case 'expired':
        return <Badge className="bg-red-500 hover:bg-red-600">Expired</Badge>;
      default:
        return <Badge className="bg-gray-500 hover:bg-gray-600">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div>
      {subscription ? (
        <Card className="border-2 border-orange-200">
          <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-2xl font-bold text-gray-900">Current Subscription</CardTitle>
                <CardDescription>Your current subscription plan details</CardDescription>
              </div>
              {getStatusBadge(subscription.status)}
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xl font-bold text-red-600">{subscription.plan.name}</h3>
                <p className="text-gray-500 mt-1">{subscription.plan.description}</p>
                
                <div className="mt-4 space-y-2">
                  {subscription.plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center">
                      <Check className="h-5 w-5 text-green-500 mr-2" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6">
                  <p className="text-2xl font-bold text-gray-900">
                    ${subscription.plan.price.toFixed(2)}
                    <span className="text-sm text-gray-500 font-normal">
                      /{subscription.plan.interval}
                    </span>
                  </p>
                </div>
              </div>
              
              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-4">Subscription Details</h4>
                
                <div className="space-y-3">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-red-500 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Start Date</p>
                      <p className="font-medium">{format(new Date(subscription.startDate), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-red-500 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">End Date</p>
                      <p className="font-medium">{format(new Date(subscription.endDate), 'MMM dd, yyyy')}</p>
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(subscription.endDate), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <RefreshCw className="h-5 w-5 text-red-500 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Auto Renewal</p>
                      <p className="font-medium">{subscription.autoRenew ? 'Enabled' : 'Disabled'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-6">
            <Button 
              variant="outline" 
              className="border-red-500 text-red-500 hover:bg-red-50"
              onClick={() => setShowCancelConfirm(true)}
              disabled={subscription.status === 'canceled'}
            >
              {subscription.status === 'canceled' ? 'Subscription Canceled' : 'Cancel Subscription'}
            </Button>
            
            <Button 
              className="bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600"
              onClick={() => setOpenDialog(true)}
              disabled={subscription.status === 'canceled'}
            >
              Change Plan
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Card className="border-2 border-orange-200">
          <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
            <CardTitle className="text-2xl font-bold text-gray-900">No Active Subscription</CardTitle>
            <CardDescription>Choose a subscription plan to get started</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="text-gray-600 mb-4">
              You don't have an active subscription. Select a plan that suits your needs.
            </p>
            <Button 
              className="bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600"
              onClick={() => setOpenDialog(true)}
            >
              View Plans
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Subscription Plans Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-red-600">Choose a Subscription Plan</DialogTitle>
            <DialogDescription>
              Select the plan that best fits your pharmacy needs
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid md:grid-cols-3 gap-4 mt-4">
            {plans.map((plan) => (
              <Card 
                key={plan.id} 
                className={`${selectedPlan?.id === plan.id ? 'border-2 border-red-500 ring-2 ring-red-200' : 'border border-gray-200'} cursor-pointer transition-all hover:shadow-md`}
                onClick={() => setSelectedPlan(plan)}
              >
                <CardHeader className={`${selectedPlan?.id === plan.id ? 'bg-gradient-to-r from-red-50 to-orange-50' : 'bg-gray-50'}`}>
                  <CardTitle className="text-xl font-bold text-gray-900">{plan.name}</CardTitle>
                  <div className="mt-2">
                    <p className="text-2xl font-bold text-gray-900">
                      ${plan.price.toFixed(2)}
                      <span className="text-sm text-gray-500 font-normal">/{plan.interval}</span>
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-gray-500 mb-4">{plan.description}</p>
                  
                  <div className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button 
                    className={selectedPlan?.id === plan.id 
                      ? "w-full bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600" 
                      : "w-full bg-gray-100 text-gray-700 hover:bg-gray-200"}
                    onClick={() => setSelectedPlan(plan)}
                  >
                    {selectedPlan?.id === plan.id ? 'Selected' : 'Select Plan'}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          
          <DialogFooter className="mt-6">
            <Button 
              variant="outline" 
              onClick={() => setOpenDialog(false)}
            >
              Cancel
            </Button>
            <Button 
              className="bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600"
              onClick={handleConfirmUpgrade}
              disabled={!selectedPlan || upgrading}
            >
              {upgrading ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-b-transparent"></div>
                  Processing...
                </>
              ) : subscription ? 'Update Subscription' : 'Subscribe'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={showCancelConfirm} onOpenChange={setShowCancelConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-red-600">Cancel Subscription</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your subscription? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 bg-orange-50 rounded-lg mt-4">
            <p className="text-gray-600">
              Your subscription will be canceled immediately, but you'll retain access until the end of the current billing period on {format(new Date(subscription?.endDate), 'MMM dd, yyyy')}.
            </p>
          </div>
          
          <DialogFooter className="mt-6">
            <Button 
              variant="outline" 
              onClick={() => setShowCancelConfirm(false)}
            >
              Keep Subscription
            </Button>
            <Button 
              variant="destructive"
              className="bg-red-500 hover:bg-red-600"
              onClick={handleCancelSubscription}
              disabled={cancelingSubscription}
            >
              {cancelingSubscription ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-b-transparent"></div>
                  Processing...
                </>
              ) : 'Cancel Subscription'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SubscriptionTab;
