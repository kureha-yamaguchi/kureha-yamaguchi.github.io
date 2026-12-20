---
layout: page
title: implementing PIPPS on smartphone robots
description: "Implementing PIPPS, a novel RL algorithm, on real-world experiments. My project during my internship at the Neural Computation Unit, Okinawa Institute of Science and Technology, supervised by Prof. Kenji Doya (July ~ September 2021)."
img: assets/img/pipps/slide6.png
importance: 6
---

**Context**: During my internship at the Neural Computation Unit at OIST in 2021, I provided embedded hardware and software support for multi-purpose, multi-sensor autonomous systems. I took the initiative to approach my supervisor Prof. Doya and collaborator Dr. Parmas with an ambitious proof-of-concept project, involving the implementation of a novel RL framework called [PIPPS](https://arxiv.org/pdf/1902.01240), which stands for probabilistic inference for particle-based policy search.

### Background:

- **PILCO**: Probabilistic Inference for Learning Control, Deisenroth & Rasmussen, 2011
- **PIPPS**: Probabilistic Inference for Particle-Based Policy Search, Parmas, Rasmussen, Peters & Doya, 2018

At the time, PILCO was arguably one of the most important model-based RL algorithms developed in 2011 by Deisenroth. PILCO achieved unprecedented learning efficiency on challenging and high-dimensional control tasks. However, the learning performance deteriorated in the presence of noise. This is because in deep and recurrent models particularly, methods of optimisation such as backpropagation is vulnerable to the exploding gradient variance.

The _PIPPS_ algorithm sought to tackle this exploding gradient problem and was developed by my collaborator, Dr Parmas along with the co-author of the original PILCO algorithm Prof. Rasmussen.

### PILCO/PIPPS algorithm:

{% include figure.liquid path="assets/img/pipps/process_flow.png" class="img-fluid rounded z-depth-1" alt="Process flow chart: init, return episode data, learn GP dynamics model (model learning), evaluate the cost and its gradient and update the policy parameters until converged (policy learning), return the optimised parameters, save the policy model, apply the policy to the system, and repeat until the task is learned, then terminate." zoomable=true %}

Both PILCO and PIPPS follow the same process flow.

{% capture policy_mapping_figure %}{% include figure.liquid path="assets/img/pipps/policy_mapping.png" class="img-fluid rounded z-depth-1" alt="The policy mapping: pi maps the state vector x to pi of x and theta, which equals the control vector u." %}{% endcapture %}

1. There is an initialisation where a random policy is applied on the robot
2. This produces the initial state-action episodic data which is transmitted between client and server
3. MODEL LEARNING: where all data is used to learn the probabilistic GP dynamics model
4. POLICY LEARNING: which minimizes the expected long-term cost wrt policy parameters
5. Once converged, optimized policy parameters are returned
6. Updated policy model is stored
7. Robot applies this new policy using This mapping, which outputs the motor controls, u, for every timestep
   <div class="row justify-content-center"><div class="col-8 col-md-4">{{ policy_mapping_figure | strip_newlines }}</div></div>
8. After the episode, state-action data is again transmitted from client to server
9. And so the cycle continues until terminated

The difference between the 2 algorithms is only in the POLICY LEARNING. Where **PILCO** computes the policy gradient analytically using moment matching, PIPPS swaps this out with a particle sampling approach. Like so:

<div class="row justify-content-center">
  <div class="col-md-6">
    {% include figure.liquid path="assets/img/pipps/total_propagation.png" class="img-fluid rounded z-depth-1" alt="Algorithm 2, the Total Propagation Algorithm used in PIPPS for evaluating the gradient: a forward pass computes a set of particle trajectories, and a backward pass combines likelihood ratio and reparameterisation gradients, weighted by their variances." zoomable=true %}
  </div>
</div>

In PIPPS this gradient evaluation algorithm is using known model derivatives with a likelihood ratio to reduce variance. The core is that dynamics model derivatives are more reliable than neural network policy derivatives.

Results from simulation experiments confirm order of magnitude reductions in the gradient variance. My research takes this one step further by applying PIPPS beyond simulations, and to real-world experiments, in order to truly demonstrate the algorithm’s robustness to noise and fundamental chaos-like nature of nonlinear computations.

{% include figure.liquid path="assets/img/pipps/simulation_results.png" class="img-fluid rounded z-depth-1" alt="Two plots of average cumulative cost against trial for PIPPS and PILCO, on cart-pole and unicycle tasks. Both fall over the trials, with PIPPS ending slightly lower." caption="Parmas et. al., 2018, ICML" zoomable=true %}

For this I used the low-cost robots developed internally at the Neural Computation Unit to support RL research which could be used to study single agent behaviours include balancing, navigation, collision avoidance, object tracking, foraging etc.

{% include figure.liquid path="assets/img/pipps/robots.png" class="img-fluid" alt="Two small white two-wheeled robots with orange wheel hubs, each carrying a smartphone upright in a cradle." %}

### Implementation (high-level overview):

My implementation involves server-side learning (in Python) and client side policy application (in JAVA) with data transmitted in between the two as a flatbuffer. (Client-side processes are denoted in yellow and server-side processes in blue.)

<div class="row justify-content-center">
  <div class="col-md-7">
    {% include figure.liquid path="assets/img/pipps/client_server.png" class="img-fluid rounded z-depth-1" alt="Diagram: the client, an Android device, sends episodic data (state, action) to the server, and the server sends policy parameters (a pytorch model) back to the client." %}
  </div>
</div>

Below, I will explain the salient bits of my code, starting from the initialisation step.

{% include figure.liquid path="assets/img/pipps/stage_initialisation.png" class="img-fluid rounded z-depth-1" alt="The process flow chart greyed out, with a red ellipse around the stage the code below belongs to, shown in colour: init and return episode data." zoomable=true %}

During initialisation, controller parameters are sampled from a Gaussian distribution. Data is recorded after applying random control signals every 50ms for 40 timesteps and the resulting state-action data is sent as a flatbuffer from the client to server.

This connection is enabled by this code on the server side, which sets up a non-blocking TCP server that listens on a specific IP address and port. When a client connects, the server accepts the connection and wraps the message in an object.

{% include figure.liquid path="assets/img/pipps/slide_appserver.png" class="img-fluid rounded z-depth-1" alt="Slide with a server icon, red arrows and brackets marking the lines discussed, and a screenshot of appserver.py: Python code that creates a listening TCP socket on a host and port, sets it non-blocking and registers it with a selector, with an accept_wrapper function that accepts a connection and attaches a libserver.Message object to it." zoomable=true %}

{% include figure.liquid path="assets/img/pipps/stage_learning.png" class="img-fluid rounded z-depth-1" alt="The process flow chart greyed out, with a red ellipse around the stage the code below belongs to, shown in colour: model learning and policy learning, from return episode data through to save policy model." zoomable=true %}

With this state-action data, we can now start the MODEL LEARNING and POLICY LEARNING on the server side.

Here we see the state-action content of the previous flatbuffer message being read, where the states are [x,x_dot,theta,theta_dot] denoting displacement,velocity, angular displacement and angular velocity and U is the action corresponding to motor wheel control.

And importantly this bit here calls for training using the pipps learning framework

{% include figure.liquid path="assets/img/pipps/slide_libserver.png" class="img-fluid rounded z-depth-1" alt="Slide with a server icon, red arrows and brackets marking the lines discussed, and a screenshot of libserver.py: a process_episode method that reads x, x_dot, theta, theta_dot and u for each timestep from the flatbuffer episode, builds input and output lists, then calls pipps.train.main()." zoomable=true %}

This code defines a method called learning that is responsible for training the agent using PIPPS and here is where the model learning and policy learning is called.

Importantly, the last bit here saves the updated policy as a pytorch file

{% include figure.liquid path="assets/img/pipps/slide_robot_train.png" class="img-fluid rounded z-depth-1" alt="Slide with a server icon, red arrows and brackets marking the lines discussed, and a screenshot of robot_train.py: a learning method that loads or creates the policy and GP dynamics model, trains the dynamics model (model learning), trains the policy with model-based rollouts (policy learning), then traces the policy model and saves it as a .ptl file." zoomable=true %}

{% include figure.liquid path="assets/img/pipps/stage_apply.png" class="img-fluid rounded z-depth-1" alt="The process flow chart greyed out, with a red ellipse around the stage the code below belongs to, shown in colour: save policy model and apply the policy to the system." zoomable=true %}

Now that the new policy parameters have been learned and the updated pytorch model has been saved, let’s see how this is applied to the robot.

This client-side code defines a framework for two types of policies, Random (which was used during initialisation) and Learned, which uses the PyTorch model to produce outputs based on the input stateVector.

{% include figure.liquid path="assets/img/pipps/slide_policies.png" class="img-fluid rounded z-depth-1" alt="Slide with a Android client icon, red arrows and brackets marking the lines discussed, and a screenshot of Policies.java: a Policies class with a Random subclass whose forward method returns a random value between -1 and 1, and a Learned subclass whose forward method runs the state vector through a PyTorch Module and returns the single output." zoomable=true %}

Again on the client-side, we now look at the following forward Method. It’s called to provide the next action based on the current orientation and wheel data, and computes an output value u_t using the policy object. This code here implements this mapping of state onto action.

{% include figure.liquid path="assets/img/pipps/slide_mainactivity.png" class="img-fluid rounded z-depth-1" alt="Slide with a Android client icon, red arrows and brackets marking the lines discussed, and a screenshot of MainActivity.java: a forward method that reads tilt angle, angular velocity, distance and speed from the timestep data, stores them as the state, calls policy.forward on the state to get u_t, and sets both wheel speeds to u_t." zoomable=true %}

After the episode, the data is sent back to the server and the loop continues until terminated.

### Results:

For the first experiment, I set the target to be x=1, which equated to the robot learning to move forward 20cm. The blue line indicates the actual trajectory taken by the robot and the orange indicate the uncertainty bounds of the predicted trajectory. With this simple experiment verifying correct implementation of PIPPS and successful robot learning, I moved onto the balancing experiment.

{% include figure.liquid path="assets/img/pipps/forward_ep1.png" class="img-fluid rounded z-depth-1" alt="Position against timestep for learned episode 1: the actual trajectory keeps rising past 2 while the predicted trajectory levels off near 0.7." caption="learned ep.1" zoomable=true %}
{% include figure.liquid path="assets/img/pipps/forward_ep2.png" class="img-fluid rounded z-depth-1" alt="Position against timestep for learned episode 2: the predicted trajectory levels off at 1.0 while the actual trajectory rises more slowly and overshoots to 1.4." caption="learned ep.2" zoomable=true %}
{% include figure.liquid path="assets/img/pipps/forward_ep3.png" class="img-fluid rounded z-depth-1" alt="Position against timestep for learned episode 3: the actual trajectory follows the prediction up to about 1.0, overshoots to 1.2 and settles near 0.85." caption="learned ep.3" zoomable=true %}
{% include figure.liquid path="assets/img/pipps/forward_ep4.png" class="img-fluid rounded z-depth-1" alt="Position against timestep for learned episode 4: the actual and predicted trajectories match closely and both settle just above 1.0." caption="learned ep.4" zoomable=true %}

The second experiment was the robot balancing experiment. We can see here the improvement in robot balancing from episode 1 of the learned policy to episode 10. This corresponds to the following video

<div class="row">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/pipps/balance_ep1.png" class="img-fluid rounded z-depth-1" alt="Four plots for the balancing task at learned episode 1: position, angle, velocity (position) and velocity (angle) against timestep, each showing the actual trajectory and the predicted trajectory with wide uncertainty bounds." caption="learned ep.1" zoomable=true %}
  </div>
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/pipps/balance_ep10.png" class="img-fluid rounded z-depth-1" alt="Four plots for the balancing task at learned episode 10: position, angle, velocity (position) and velocity (angle) against timestep, each showing the actual trajectory and the predicted trajectory with uncertainty bounds." caption="learned ep.10" zoomable=true %}
  </div>
</div>

{% include video.liquid path="assets/video/pipps_balance.mp4" class="img-fluid rounded z-depth-1" controls=true caption="Learned episode 10" %}

This project was a great opportunity to rapidly assimilate new computational and mathematical ideas and techniques. We were able to identify and make significant software improvements surrounding sensor signal processing and motor control, in order to reduce uncertainty in the predicted trajectory.
