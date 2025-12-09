// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Demo {
    address owner;

    event Paid(address indexed_from, uint _amount, uint _timestamp);

    constructor() {
        owner = msg.sender;
    }

    receive() external payable {
        pay();
    }

    // require
    // revert
    // assert
    function pay() public payable { 
        emit Paid(msg.sender, msg.value, block.timestamp); //журнал событий в бч
    }

    modifier onlyOwner(address _to) {
        require(msg.sender == owner, "Not owner");
        require(_to != address(0), "Incorrect address");
        _; //выход из модификатора и переход к выполнению тела функции
        //require(...);
    }

    function withdraw(address payable _to) external onlyOwner(_to) {
        // Panic type error
        //assert(msg.sender == owner);

        //одно и то же
        // require(msg.sender == owner, "Not owner");
        // if(msg.sender != owner) {
        //     revert("Not owner");
        // }
        
        _to.transfer(address(this).balance);
    }
}