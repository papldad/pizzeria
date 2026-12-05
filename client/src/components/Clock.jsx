import React from 'react';

class Clock extends React.Component {
  constructor(props) {
    super(props);
    this.state = { now: new Date(), showUtc: false };
    this.toggle = this.toggle.bind(this);
  }

  componentDidMount() {
    this.timer = setInterval(() => this.setState({ now: new Date() }), 1000);
  }

  componentWillUnmount() {
    clearInterval(this.timer);
  }

  toggle() {
    this.setState({ showUtc: !this.state.showUtc });
  }

  render() {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const text = this.state.showUtc ? this.state.now.toUTCString() : this.state.now.toLocaleString('ru-RU');
    return (
      <div className="clock">
        <span>Таймзона: {zone}</span>
        <span>{text}</span>
        <button className="nav-btn" onClick={this.toggle}>{this.state.showUtc ? 'Местное время' : 'Показать UTC'}</button>
      </div>
    );
  }
}

export default Clock;