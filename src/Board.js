
import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

export default class Board extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      clients: {
        backlog: this.getClients(),
        inProgress: [],
        complete: []
      }
    };

    this.swimlanes = {
      backlog: React.createRef(),
      inProgress: React.createRef(),
      complete: React.createRef()
    };

    this.drake = null;
  }

  getClients() {
    return [
      ['1', 'Stark, White and Abbott', 'Cloned Optimal Architecture'],
      ['2', 'Wiza LLC', 'Exclusive Bandwidth-Monitored Implementation'],
      ['3', 'Nolan LLC', 'Vision-Oriented 4Thgeneration Graphicaluserinterface'],
      ['4', 'Thompson PLC', 'Streamlined Regional Knowledgeuser'],
      ['5', 'Walker-Williamson', 'Team-Oriented 6Thgeneration Matrix'],
      ['6', 'Boehm and Sons', 'Automated Systematic Paradigm'],
      ['7', 'Runolfsson, Hegmann and Block', 'Integrated Transitional Strategy'],
      ['8', 'Schumm-Labadie', 'Operative Heuristic Challenge'],
      ['9', 'Kohler Group', 'Re-Contextualized Multi-Tasking Attitude'],
      ['10', 'Romaguera Inc', 'Managed Foreground Toolset'],
      ['11', 'Reilly-King', 'Future-Proofed Interactive Toolset'],
      ['12', 'Emard, Champlin and Runolfsdottir', 'Devolved Needs-Based Capability'],
      ['13', 'Fritsch, Cronin and Wolff', 'Open-Source 3Rdgeneration Website'],
      ['14', 'Borer LLC', 'Profit-Focused Incremental Orchestration'],
      ['15', 'Emmerich-Ankunding', 'User-Centric Stable Extranet'],
      ['16', 'Willms-Abbott', 'Progressive Bandwidth-Monitored Access'],
      ['17', 'Brekke PLC', 'Intuitive User-Facing Customerloyalty'],
      ['18', 'Bins, Toy and Klocko', 'Integrated Assymetric Software'],
      ['19', 'Hodkiewicz-Hayes', 'Programmable Systematic Securedline'],
      ['20', 'Murphy, Lang and Ferry', 'Organized Explicit Access']
    ].map(function (item) {
      return {
        id: item[0],
        name: item[1],
        description: item[2],
        status: 'backlog'
      };
    });
  }

  componentDidMount() {
    this.drake = Dragula([
      this.swimlanes.backlog.current,
      this.swimlanes.inProgress.current,
      this.swimlanes.complete.current
    ]);

    this.drake.on('drop', this.handleDrop);
  }

  componentWillUnmount() {
    if (this.drake) {
      this.drake.destroy();
      this.drake = null;
    }
  }

  getLaneName(container) {
    if (container === this.swimlanes.backlog.current) {
      return 'backlog';
    }

    if (container === this.swimlanes.inProgress.current) {
      return 'inProgress';
    }

    if (container === this.swimlanes.complete.current) {
      return 'complete';
    }

    return null;
  }

  getStatus(lane) {
    switch (lane) {
      case 'inProgress':
        return 'in-progress';
      case 'complete':
        return 'complete';
      default:
        return 'backlog';
    }
  }

  handleDrop = (element, target, source, sibling) => {
    if (!target || !source) {
      return;
    }

    const sourceLane = this.getLaneName(source);
    const targetLane = this.getLaneName(target);

    if (!sourceLane || !targetLane) {
      return;
    }

    const draggedId = element.getAttribute('data-id');

    const siblingId = sibling
      ? sibling.getAttribute('data-id')
      : null;

    // Revert Dragula's direct DOM changes.
    // React will render the updated board from state.
    this.drake.cancel(true);

    this.setState(prevState => {
      const clients = {
        backlog: [...prevState.clients.backlog],
        inProgress: [...prevState.clients.inProgress],
        complete: [...prevState.clients.complete]
      };

      // Find dragged card.
      const sourceIndex = clients[sourceLane].findIndex(
        client => String(client.id) === String(draggedId)
      );

      if (sourceIndex === -1) {
        return null;
      }

      // Remove card from original lane.
      let movedCard = clients[sourceLane].splice(sourceIndex, 1)[0];

      // Update card status.
      movedCard = {
        ...movedCard,
        status: this.getStatus(targetLane)
      };

      // Find the position where the card should be inserted.
      let targetIndex = clients[targetLane].length;

      if (siblingId !== null) {
        const index = clients[targetLane].findIndex(
          client => String(client.id) === String(siblingId)
        );

        if (index !== -1) {
          targetIndex = index;
        }
      }

      // Insert card into the target lane.
      clients[targetLane].splice(targetIndex, 0, movedCard);

      return {
        clients: clients
      };
    });
  };

  renderSwimlane(name, clients, ref) {
    return (
      <Swimlane
        name={name}
        clients={clients}
        dragulaRef={ref}
      />
    );
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">

            <div className="col-md-4">
              {this.renderSwimlane(
                'Backlog',
                this.state.clients.backlog,
                this.swimlanes.backlog
              )}
            </div>

            <div className="col-md-4">
              {this.renderSwimlane(
                'In Progress',
                this.state.clients.inProgress,
                this.swimlanes.inProgress
              )}
            </div>

            <div className="col-md-4">
              {this.renderSwimlane(
                'Complete',
                this.state.clients.complete,
                this.swimlanes.complete
              )}
            </div>

          </div>
        </div>
      </div>
    );
  }
}
