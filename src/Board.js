import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

export default class Board extends React.Component {
  constructor(props) {
    super(props);
    const clients = this.getClients();
    this.state = {
      clients: {
        backlog: clients.map(client => ({ ...client, status: 'backlog' })),
        inProgress: [],
        complete: [],
      }
    };
    this.swimlanes = {
      backlog: React.createRef(),
      inProgress: React.createRef(),
      complete: React.createRef(),
    };
    this.dragula = null;
  }
  getClients() {
    return [
      ['1','Stark, White and Abbott','Cloned Optimal Architecture', 'in-progress'],
      ['2','Wiza LLC','Exclusive Bandwidth-Monitored Implementation', 'complete'],
      ['3','Nolan LLC','Vision-Oriented 4Thgeneration Graphicaluserinterface', 'backlog'],
      ['4','Thompson PLC','Streamlined Regional Knowledgeuser', 'in-progress'],
      ['5','Walker-Williamson','Team-Oriented 6Thgeneration Matrix', 'in-progress'],
      ['6','Boehm and Sons','Automated Systematic Paradigm', 'backlog'],
      ['7','Runolfsson, Hegmann and Block','Integrated Transitional Strategy', 'backlog'],
      ['8','Schumm-Labadie','Operative Heuristic Challenge', 'backlog'],
      ['9','Kohler Group','Re-Contextualized Multi-Tasking Attitude', 'backlog'],
      ['10','Romaguera Inc','Managed Foreground Toolset', 'backlog'],
      ['11','Reilly-King','Future-Proofed Interactive Toolset', 'complete'],
      ['12','Emard, Champlin and Runolfsdottir','Devolved Needs-Based Capability', 'backlog'],
      ['13','Fritsch, Cronin and Wolff','Open-Source 3Rdgeneration Website', 'complete'],
      ['14','Borer LLC','Profit-Focused Incremental Orchestration', 'backlog'],
      ['15','Emmerich-Ankunding','User-Centric Stable Extranet', 'in-progress'],
      ['16','Willms-Abbott','Progressive Bandwidth-Monitored Access', 'in-progress'],
      ['17','Brekke PLC','Intuitive User-Facing Customerloyalty', 'complete'],
      ['18','Bins, Toy and Klocko','Integrated Assymetric Software', 'backlog'],
      ['19','Hodkiewicz-Hayes','Programmable Systematic Securedline', 'backlog'],
      ['20','Murphy, Lang and Ferry','Organized Explicit Access', 'backlog'],
    ].map(companyDetails => ({
      id: companyDetails[0],
      name: companyDetails[1],
      description: companyDetails[2],
      status: companyDetails[3],
    }));
  }
  renderSwimlane(name, laneKey, clients, ref) {
    return (
      <Swimlane
        name={name}
        clients={clients}
        dragulaRef={ref}
        laneKey={laneKey}
      />
    );
  }

  componentDidMount() {
    const containers = [
      this.swimlanes.backlog.current,
      this.swimlanes.inProgress.current,
      this.swimlanes.complete.current,
    ].filter(Boolean);

    this.dragula = Dragula(containers);
    this.dragula.on('drop', (el, target, source, sibling) => {
      this.handleDrop(el, target, source, sibling);
    });
  }

  componentWillUnmount() {
    if (this.dragula) {
      this.dragula.destroy();
      this.dragula = null;
    }
  }

  handleDrop(el, target, source, sibling) {
    if (!el || !target || !source) {
      return;
    }

    const movedCardId = el.dataset.id;
    const destinationLane = target.dataset.lane;
    if (!movedCardId || !destinationLane) {
      return;
    }

    // Revert Dragula's direct DOM move so React can render the canonical result.
    if (this.dragula) {
      this.dragula.cancel(true);
    }

    const statusKeyByLane = {
      backlog: 'backlog',
      'in-progress': 'inProgress',
      complete: 'complete',
    };
    const destinationStateKey = statusKeyByLane[destinationLane];
    if (!destinationStateKey) {
      return;
    }

    this.setState(prevState => {
      const updatedClients = {
        backlog: [...prevState.clients.backlog],
        inProgress: [...prevState.clients.inProgress],
        complete: [...prevState.clients.complete],
      };

      let movedCard = null;
      Object.keys(updatedClients).forEach(laneKey => {
        const index = updatedClients[laneKey].findIndex(client => client.id === movedCardId);
        if (index !== -1) {
          movedCard = updatedClients[laneKey][index];
          updatedClients[laneKey].splice(index, 1);
        }
      });

      if (!movedCard) {
        return null;
      }

      const updatedMovedCard = {
        ...movedCard,
        status: destinationLane,
      };

      const siblingCardId = sibling ? sibling.dataset.id : null;
      let insertAt = updatedClients[destinationStateKey].length;
      if (siblingCardId) {
        const siblingIndex = updatedClients[destinationStateKey]
          .findIndex(client => client.id === siblingCardId);
        if (siblingIndex !== -1) {
          insertAt = siblingIndex;
        }
      }

      updatedClients[destinationStateKey].splice(insertAt, 0, updatedMovedCard);
      return { clients: updatedClients };
    });
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-4">
              {this.renderSwimlane('Backlog', 'backlog', this.state.clients.backlog, this.swimlanes.backlog)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('In Progress', 'in-progress', this.state.clients.inProgress, this.swimlanes.inProgress)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('Complete', 'complete', this.state.clients.complete, this.swimlanes.complete)}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
