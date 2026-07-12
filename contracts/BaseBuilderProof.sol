// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract BaseBuilderProof {
    address public builder;

    constructor() {
        builder = msg.sender;
    }
}
